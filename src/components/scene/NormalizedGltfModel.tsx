import { Component, type ReactNode, Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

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
  rotationY?: number;
  position?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  materialTweaks?: (mesh: THREE.Mesh) => void;
}

function InnerNormalizedGltf({
  url,
  nodeName,
  targetHeight,
  targetMaxPlanarSpan,
  verticalAnchor = 'bottom',
  autoAlignWideAxisToZ = false,
  rotationY = 0,
  position = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  materialTweaks,
}: InnerNormalizedGltfProps) {
  const gltf = useGLTF(url);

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
      -center.x * scale,
      -anchorY * scale,
      -center.z * scale
    );

    orientGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;

        const bvhGeom = mesh.geometry as unknown as {
          boundsTree?: unknown;
          computeBoundsTree?: () => void;
        };
        if (mesh.geometry && !bvhGeom.boundsTree && typeof bvhGeom.computeBoundsTree === 'function') {
          try {
            bvhGeom.computeBoundsTree();
          } catch {
            // Skip non-indexed or degenerate geometry safely
          }
        }

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          const std = mat as THREE.MeshStandardMaterial;
          if (std.map) std.map.anisotropy = 8;
          if (std.normalMap) std.normalMap.anisotropy = 8;
          if (std.roughnessMap) std.roughnessMap.anisotropy = 8;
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
    gltf.scene,
    materialTweaks,
    nodeName,
    receiveShadow,
    targetHeight,
    targetMaxPlanarSpan,
    verticalAnchor,
  ]);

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
