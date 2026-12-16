import { Component, type ReactNode, Suspense, useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../types/museum';

useGLTF.setDecoderPath('/draco/');

const noRaycast = () => null;
const HIGH_POLY_TRI_THRESHOLD = 80000;

const modelMountListeners = new Set<() => void>();

export function subscribeModelMounts(cb: () => void): () => void {
  modelMountListeners.add(cb);
  return () => {
    modelMountListeners.delete(cb);
  };
}

function notifyModelMounted() {
  for (const cb of modelMountListeners) {
    cb();
  }
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface InnerNormalizedGltfProps {
  url: string;
  nodeName?: string;
  targetHeight?: number;
  targetMaxPlanarSpan?: number;
  verticalAnchor?: 'bottom' | 'top';
  autoAlignWideAxisToZ?: boolean;
  centerPlanarByBottomSliceRatio?: number;
  disableMeshRaycast?: boolean;
  rotationY?: number;
  position?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  graphicsQuality?: GraphicsQuality;
  materialTweaks?: (mesh: THREE.Mesh) => void;
}

function InnerNormalizedGltf({
  url,
  nodeName,
  targetHeight,
  targetMaxPlanarSpan,
  verticalAnchor = 'bottom',
  autoAlignWideAxisToZ = false,
  centerPlanarByBottomSliceRatio,
  disableMeshRaycast = false,
  rotationY = 0,
  position = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  graphicsQuality = 'high',
  materialTweaks,
}: InnerNormalizedGltfProps) {
  const gltf = useGLTF(url, '/draco/');

  const { wrapperGroup } = useMemo(() => {
    let source: THREE.Object3D = gltf.scene;
    if (nodeName) {
      const found = gltf.scene.getObjectByName(nodeName);
      if (found) {
        source = found;
      }
    }

    const cloned = source.clone(true);
    cloned.position.set(0, 0, 0);
    cloned.rotation.set(0, 0, 0);
    cloned.scale.set(1, 1, 1);
    cloned.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(cloned);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    let extraRotY = 0;
    if (autoAlignWideAxisToZ && rawSize.x > rawSize.z) {
      extraRotY = Math.PI / 2;
    }

    const holder = new THREE.Group();
    const orientGroup = new THREE.Group();
    orientGroup.rotation.y = extraRotY;
    orientGroup.add(cloned);
    holder.add(orientGroup);
    holder.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(orientGroup);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    let anchorCenterX = center.x;
    let anchorCenterZ = center.z;
    if (
      centerPlanarByBottomSliceRatio &&
      centerPlanarByBottomSliceRatio > 0 &&
      size.y > 0.0001
    ) {
      const maxSliceY = box.min.y + size.y * centerPlanarByBottomSliceRatio;
      let sliceMinX = Infinity;
      let sliceMaxX = -Infinity;
      let sliceMinZ = Infinity;
      let sliceMaxZ = -Infinity;
      const tmp = new THREE.Vector3();
      orientGroup.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        const posAttr = mesh.geometry.getAttribute('position');
        if (!posAttr) return;
        for (let i = 0; i < posAttr.count; i += 1) {
          tmp.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
          if (tmp.y <= maxSliceY) {
            if (tmp.x < sliceMinX) sliceMinX = tmp.x;
            if (tmp.x > sliceMaxX) sliceMaxX = tmp.x;
            if (tmp.z < sliceMinZ) sliceMinZ = tmp.z;
            if (tmp.z > sliceMaxZ) sliceMaxZ = tmp.z;
          }
        }
      });
      if (sliceMinX <= sliceMaxX && sliceMinZ <= sliceMaxZ) {
        anchorCenterX = (sliceMinX + sliceMaxX) * 0.5;
        anchorCenterZ = (sliceMinZ + sliceMaxZ) * 0.5;
      }
    }

    let scale = 1;
    const candidates: number[] = [];
    if (targetHeight && size.y > 0.0001) {
      candidates.push(targetHeight / size.y);
    }
    const maxPlanar = Math.max(size.x, size.z);
    if (targetMaxPlanarSpan && maxPlanar > 0.0001) {
      candidates.push(targetMaxPlanarSpan / maxPlanar);
    }
    if (candidates.length > 0) {
      scale = Math.min(...candidates);
    }

    orientGroup.scale.setScalar(scale);
    const anchorY = verticalAnchor === 'top' ? box.max.y : box.min.y;
    orientGroup.position.set(
      -anchorCenterX * scale,
      -anchorY * scale,
      -anchorCenterZ * scale
    );

    orientGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;

        const triCount =
          ((mesh.geometry?.index
            ? mesh.geometry.index.count
            : mesh.geometry?.attributes?.position?.count ?? 0) as number) / 3;

        if (disableMeshRaycast || triCount > HIGH_POLY_TRI_THRESHOLD) {
          mesh.raycast = noRaycast;
        } else {
          const bvhGeom = mesh.geometry as unknown as {
            boundsTree?: unknown;
            computeBoundsTree?: () => void;
          };
          if (
            mesh.geometry &&
            !bvhGeom.boundsTree &&
            typeof bvhGeom.computeBoundsTree === 'function'
          ) {
            try {
              bvhGeom.computeBoundsTree();
            } catch {
              // Skip non-indexed or degenerate geometry safely
            }
          }
        }

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          const std = mat as THREE.MeshStandardMaterial;
          if (std.map) std.map.anisotropy = 8;
          if (std.normalMap) std.normalMap.anisotropy = 8;
          if (std.roughnessMap) std.roughnessMap.anisotropy = 8;
          if (std.metalnessMap) std.metalnessMap.anisotropy = 8;

          const phys = mat as THREE.MeshPhysicalMaterial;
          if (phys.isMeshPhysicalMaterial) {
            if (phys.transmission > 0) {
              phys.transmission = 0;
              phys.transparent = true;
              phys.opacity = Math.min(phys.opacity ?? 1, 0.45);
              phys.needsUpdate = true;
            }
            if (graphicsQuality === 'laptop') {
              phys.clearcoat = 0;
              phys.sheen = 0;
              phys.needsUpdate = true;
            }
          }
        });

        if (materialTweaks) {
          materialTweaks(mesh);
        }
      }
    });

    return { wrapperGroup: holder };
  }, [
    autoAlignWideAxisToZ,
    castShadow,
    centerPlanarByBottomSliceRatio,
    disableMeshRaycast,
    gltf.scene,
    graphicsQuality,
    materialTweaks,
    nodeName,
    receiveShadow,
    targetHeight,
    targetMaxPlanarSpan,
    verticalAnchor,
  ]);

  useEffect(() => {
    notifyModelMounted();
  }, [wrapperGroup]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={wrapperGroup} />
    </group>
  );
}

export interface NormalizedGltfModelProps extends InnerNormalizedGltfProps {
  fallback?: ReactNode;
}

export function NormalizedGltfModel({
  fallback = null,
  ...props
}: NormalizedGltfModelProps) {
  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <InnerNormalizedGltf {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
