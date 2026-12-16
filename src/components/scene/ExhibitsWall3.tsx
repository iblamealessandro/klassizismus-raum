import { useCallback, useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  GraphicsQuality,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import {
  mergeOwnedGeometries,
  transformGeometry,
} from '../../utils/mergeStaticMeshes';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';
import {
  GeorgesJacobArmchairReplica,
  ValadierCandelabraReplica,
} from './Wall3Replicas';

const SAMPLE_MARBLE_NORMAL = new THREE.Vector2(0.5, 0.5);
const SAMPLE_GOLD_NORMAL = new THREE.Vector2(0.16, 0.16);
const SAMPLE_STUCCO_NORMAL = new THREE.Vector2(0.24, 0.24);
const SAMPLE_ROSETTE_OUTER = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
const SAMPLE_ROSETTE_INNER = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
const SAMPLE_PEARL_ZS = Array.from({ length: 7 }, (_, i) => -0.048 + i * 0.016);

interface ExhibitsWall3Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}

const wedgwoodTextureCache = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

function createMidnightWedgwoodTexture(sourceTex: THREE.Texture): THREE.CanvasTexture {
  const cached = wedgwoodTextureCache.get(sourceTex);
  if (cached) return cached;

  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!img || !('width' in img) || !img.width || !img.height) {
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 4;
    fallbackCanvas.height = 4;
    const fCtx = fallbackCanvas.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#181F2A';
      fCtx.fillRect(0, 0, 4, 4);
    }
    const fTex = new THREE.CanvasTexture(fallbackCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    return fTex;
  }

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img as CanvasImageSource, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const blueExcess = b - (r * 0.65 + g * 0.35);
      const t = Math.min(1, Math.max(0, (blueExcess - 10) / 28));
      if (t > 0.01) {
        const shade = Math.min(1.12, Math.max(0.48, Math.max(r, g, b) / 210));
        const targetR = 23 * shade;
        const targetG = 30 * shade;
        const targetB = 42 * shade;

        data[i] = Math.round(r * (1 - t) + targetR * t);
        data[i + 1] = Math.round(g * (1 - t) + targetG * t);
        data[i + 2] = Math.round(b * (1 - t) + targetB * t);
      } else {
        data[i] = Math.round(r * 0.94);
        data[i + 1] = Math.round(g * 0.93);
        data[i + 2] = Math.round(b * 0.89);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const outTex = new THREE.CanvasTexture(canvas);
  outTex.colorSpace = THREE.SRGBColorSpace;
  outTex.flipY = sourceTex.flipY;
  outTex.anisotropy = 8;
  outTex.needsUpdate = true;
  wedgwoodTextureCache.set(sourceTex, outTex);
  return outTex;
}

function CandelabraPedestal({
  position,
  lightingMode,
  graphicsQuality,
  onFocus,
  onSelectStation,
}: {
  position: [number, number, number];
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  onFocus: () => void;
  onSelectStation: () => void;
}) {
  const marble = useMonolithicMarblePbr();
  const porphyryTex = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const isEvening = lightingMode === 'candlelight';

  const { marbleGeo, brassGeo } = useMemo(() => {
    const mGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(0.6, 0.08, 0.6), [0, 0.04, 0], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.BoxGeometry(0.52, 0.05, 0.52), [0, 0.105, 0], [0, 0, 0], '#ECE5D8'),
      transformGeometry(new THREE.BoxGeometry(0.52, 0.07, 0.52), [0, 0.685, 0], [0, 0, 0], '#F4EFE6'),
    ]);
    const bGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(0.48, 0.02, 0.48), [0, 0.14, 0]),
      transformGeometry(new THREE.BoxGeometry(0.48, 0.02, 0.48), [0, 0.64, 0]),
    ]);
    return { marbleGeo: mGeo, brassGeo: bGeo };
  }, []);

  useEffect(() => {
    return () => {
      marbleGeo.dispose();
      brassGeo.dispose();
    };
  }, [brassGeo, marbleGeo]);

  return (
    <group position={position}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocus();
        }}
      >
        <mesh geometry={marbleGeo} castShadow receiveShadow>
          <meshStandardMaterial
            vertexColors
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.31}
          />
        </mesh>
        <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.48, 0.44]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.26}
            metalness={0.05}
          />
        </mesh>
        <mesh geometry={brassGeo}>
          <meshStandardMaterial color="#C8A252" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>

      <NormalizedGltfModel
        url="/assets/models/sketchfab/classical-candelabrum.glb"
        position={[0, 0.72, 0]}
        targetHeight={0.74}
        targetMaxPlanarSpan={0.48}
        verticalAnchor="bottom"
        rotationY={-Math.PI / 2}
        graphicsQuality={graphicsQuality}
        disableMeshRaycast
        fallback={
          <group position={[0, 0.12, 0]} scale={0.62}>
            <ValadierCandelabraReplica lightingMode={lightingMode} phaseOffset={0} />
          </group>
        }
      />

      {/* Invisible Hitbox (0 draw calls) */}
      <mesh
        position={[0, 1.09, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onSelectStation();
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerLeave={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[0.5, 0.76, 0.5]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {graphicsQuality === 'high' && isEvening && (
        <pointLight
          position={[0, 1.52, 0]}
          color="#FFC470"
          intensity={2.8}
          distance={5.5}
          decay={1.8}
          castShadow={false}
        />
      )}
    </group>
  );
}

function MaterialStationConsole({
  graphicsQuality,
  showMarkers,
  hideLabels,
  highContrast,
  onFocusConsole,
  onSelectSample,
  onOpenAnalogDigital,
}: {
  graphicsQuality: GraphicsQuality;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onFocusConsole: () => void;
  onSelectSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}) {
  const { invalidate } = useThree();
  const marble = useMonolithicMarblePbr();
  const finePlaster = usePbrTextureSet('plastered_wall_02', 6, 6);
  const qrTexture = useMemo(() => getProceduralCanvasTexture('qr-board'), []);
  const porphyryTex = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const walnutTex = useMemo(() => getProceduralCanvasTexture('dark-walnut-wood'), []);
  const giltBronzeTex = useMemo(() => getProceduralCanvasTexture('chased-gilt-bronze'), []);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const { chamferedMarbleGeo, walnutSampleGeo, giltSampleGeo, stuccoRosetteGeo } = useMemo(() => {
    const w = 0.11;
    const d = 0.095;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -d / 2);
    shape.lineTo(w / 2, -d / 2);
    shape.lineTo(w / 2, d / 2);
    shape.lineTo(-w / 2, d / 2);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    geo.rotateX(-Math.PI / 2);
    geo.computeBoundingBox();

    const posAttr = geo.getAttribute('position');
    const normAttr = geo.getAttribute('normal');
    const uvAttr = geo.getAttribute('uv');
    const box = geo.boundingBox!;
    const sx = Math.max(box.max.x - box.min.x, 0.001);
    const sy = Math.max(box.max.y - box.min.y, 0.001);
    const sz = Math.max(box.max.z - box.min.z, 0.001);

    for (let i = 0; i < posAttr.count; i += 1) {
      const px = (posAttr.getX(i) - box.min.x) / sx;
      const py = (posAttr.getY(i) - box.min.y) / sy;
      const pz = (posAttr.getZ(i) - box.min.z) / sz;
      const nx = Math.abs(normAttr.getX(i));
      const ny = Math.abs(normAttr.getY(i));
      const nz = Math.abs(normAttr.getZ(i));

      if (ny >= nx && ny >= nz) {
        uvAttr.setXY(i, px, pz);
      } else if (nx >= nz) {
        uvAttr.setXY(i, pz, py);
      } else {
        uvAttr.setXY(i, px, py);
      }
    }
    uvAttr.needsUpdate = true;

    // Sample 2 Left Carved Walnut Half (11 meshes -> 1 mesh)
    const walnutParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(0.068, 0.02, 0.13), [-0.036, 0.035, 0]),
      transformGeometry(new THREE.BoxGeometry(0.056, 0.015, 0.13), [-0.036, 0.052, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 24), [-0.036, 0.067, 0], [Math.PI / 2, 0, 0]),
      transformGeometry(new THREE.BoxGeometry(0.062, 0.014, 0.13), [-0.036, 0.082, 0]),
    ];
    for (const pz of SAMPLE_PEARL_ZS) {
      walnutParts.push(
        transformGeometry(new THREE.SphereGeometry(0.0055, 10, 10), [-0.064, 0.067, pz])
      );
    }

    // Sample 2 Right Fire-Gilded Bronze Half (11 meshes -> 1 mesh)
    const giltParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.BoxGeometry(0.068, 0.02, 0.13), [0.036, 0.035, 0]),
      transformGeometry(new THREE.BoxGeometry(0.056, 0.015, 0.13), [0.036, 0.052, 0]),
      transformGeometry(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 24), [0.036, 0.067, 0], [Math.PI / 2, 0, 0]),
      transformGeometry(new THREE.BoxGeometry(0.062, 0.014, 0.13), [0.036, 0.082, 0]),
    ];
    for (const pz of SAMPLE_PEARL_ZS) {
      giltParts.push(
        transformGeometry(new THREE.SphereGeometry(0.0055, 10, 10), [0.064, 0.067, pz])
      );
    }

    // Sample 3 White Gypsum Stucco Rosette (32 meshes -> 1 mesh)
    const stuccoParts: THREE.BufferGeometry[] = [
      transformGeometry(new THREE.CylinderGeometry(0.076, 0.082, 0.016, 32), [0, 0.032, 0], [0, 0, 0], '#E8E1D4'),
      transformGeometry(new THREE.TorusGeometry(0.074, 0.006, 12, 32), [0, 0.04, 0], [Math.PI / 2, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.TorusGeometry(0.036, 0.0045, 12, 32), [0, 0.049, 0], [Math.PI / 2, 0, 0], '#EBE4D8'),
      transformGeometry(new THREE.CylinderGeometry(0.011, 0.014, 0.012, 24), [0, 0.058, 0], [0, 0, 0], '#F5F0E6'),
    ];
    for (const ang of SAMPLE_ROSETTE_OUTER) {
      stuccoParts.push(
        transformGeometry(
          new THREE.BoxGeometry(0.032, 0.009, 0.011),
          [Math.cos(ang) * 0.052, 0.045, Math.sin(ang) * 0.052],
          [0, -ang, 0],
          '#F4EFE6'
        )
      );
    }
    for (const ang of SAMPLE_ROSETTE_INNER) {
      stuccoParts.push(
        transformGeometry(
          new THREE.BoxGeometry(0.02, 0.008, 0.008),
          [Math.cos(ang) * 0.022, 0.054, Math.sin(ang) * 0.022],
          [0, -ang, 0],
          '#F6F2EA'
        )
      );
    }

    return {
      chamferedMarbleGeo: geo,
      walnutSampleGeo: mergeOwnedGeometries(walnutParts),
      giltSampleGeo: mergeOwnedGeometries(giltParts),
      stuccoRosetteGeo: mergeOwnedGeometries(stuccoParts),
    };
  }, []);

  useEffect(() => {
    return () => {
      chamferedMarbleGeo.dispose();
      walnutSampleGeo.dispose();
      giltSampleGeo.dispose();
      stuccoRosetteGeo.dispose();
    };
  }, [chamferedMarbleGeo, giltSampleGeo, stuccoRosetteGeo, walnutSampleGeo]);

  const tweakPortlandVaseMaterial = useCallback((mesh: THREE.Mesh) => {
    const oldMat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
    if (!oldMat) return;
    const origMap = oldMat.map;
    const remapped = origMap ? createMidnightWedgwoodTexture(origMap) : null;
    mesh.material = new THREE.MeshStandardMaterial({
      color: remapped ? '#FFFFFF' : '#181F2A',
      map: remapped,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
  }, []);

  return (
    <group position={[5.24, 0, 3.2]} rotation={[0, -Math.PI / 2, 0]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusConsole();
        }}
      >
        <NormalizedGltfModel
          url="/assets/models/ClassicConsole_01/ClassicConsole_01_1k.gltf"
          position={[0, 0, 0]}
          targetHeight={0.88}
          targetMaxPlanarSpan={1.58}
          verticalAnchor="bottom"
          graphicsQuality={graphicsQuality}
        />
      </group>

      {/* Sample 1 (x = -0.52): Chamfered Carrara Marble Block */}
      <group
        position={[-0.52, 0.8805, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-marble');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Carrara-Marmor');
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh position={[0, 0.011, 0]} receiveShadow>
          <boxGeometry args={[0.2, 0.022, 0.18]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.023, 0]}>
          <boxGeometry args={[0.204, 0.004, 0.184]} />
          <meshStandardMaterial color="#D4AE56" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.033, 0]} receiveShadow>
          <boxGeometry args={[0.136, 0.016, 0.12]} />
          <meshStandardMaterial
            color="#E5DFD3"
            map={marble.diff}
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_MARBLE_NORMAL}
            roughnessMap={marble.rough}
            roughness={0.76}
          />
        </mesh>
        <mesh position={[0, 0.053, 0]} geometry={chamferedMarbleGeo} receiveShadow>
          <meshStandardMaterial
            color="#F5F1E9"
            map={marble.diff}
            normalMap={marble.nor}
            normalScale={SAMPLE_MARBLE_NORMAL}
            roughnessMap={marble.rough}
            roughness={0.18}
          />
        </mesh>
        {hoveredItem === 'Carrara-Marmor' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Carrara-Marmor
            </div>
          </Html>
        )}
      </group>

      {/* Sample 2 (x = -0.26): Carved Dark Walnut Wood & Fire-Gilded Bronze */}
      <group
        position={[-0.26, 0.8805, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-gilded-wood');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Vergoldetes Nussbaumholz');
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh position={[0, 0.011, 0]} receiveShadow>
          <boxGeometry args={[0.2, 0.022, 0.18]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.023, 0]}>
          <boxGeometry args={[0.204, 0.004, 0.184]} />
          <meshStandardMaterial color="#D4AE56" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh geometry={walnutSampleGeo} receiveShadow>
          <meshStandardMaterial
            map={walnutTex}
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_GOLD_NORMAL}
            roughness={0.5}
          />
        </mesh>
        <mesh position={[0, 0.053, 0]}>
          <boxGeometry args={[0.008, 0.056, 0.13]} />
          <meshStandardMaterial map={porphyryTex} roughness={0.42} />
        </mesh>
        <mesh geometry={giltSampleGeo}>
          <meshStandardMaterial
            map={giltBronzeTex}
            metalness={0.88}
            roughness={0.21}
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_GOLD_NORMAL}
          />
        </mesh>

        {hoveredItem === 'Vergoldetes Nussbaumholz' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Vergoldetes Nussbaumholz
            </div>
          </Html>
        )}
      </group>

      {/* Sample 4 (x = 0.00): Portland Vase */}
      <group
        position={[0.0, 0.8805, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onSelectSample('sample-jasperware');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Portland-Vase');
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh position={[0, 0.011, 0]} receiveShadow>
          <boxGeometry args={[0.2, 0.022, 0.18]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.023, 0]}>
          <boxGeometry args={[0.204, 0.004, 0.184]} />
          <meshStandardMaterial color="#D4AE56" metalness={0.88} roughness={0.22} />
        </mesh>
        <NormalizedGltfModel
          url="/assets/models/sketchfab/portland-vase.glb"
          position={[0, 0.025, 0]}
          targetHeight={0.26}
          targetMaxPlanarSpan={0.18}
          verticalAnchor="bottom"
          graphicsQuality={graphicsQuality}
          materialTweaks={tweakPortlandVaseMaterial}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/brass_vase_03/brass_vase_03_1k.gltf"
              position={[0, 0.025, 0]}
              targetHeight={0.26}
              verticalAnchor="bottom"
              graphicsQuality={graphicsQuality}
            />
          }
        />
        {hoveredItem === 'Portland-Vase' && (
          <Html
            position={[0, 0.36, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Jasperware: Portland-Vase (Station 7)
            </div>
          </Html>
        )}
      </group>

      {/* Sample 3 (x = +0.26): Merged Stucco Rosette Relief */}
      <group
        position={[0.26, 0.8805, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-stucco');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Stuck-Rosette');
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh position={[0, 0.011, 0]} receiveShadow>
          <boxGeometry args={[0.2, 0.022, 0.18]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.023, 0]}>
          <boxGeometry args={[0.204, 0.004, 0.184]} />
          <meshStandardMaterial color="#D4AE56" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh geometry={stuccoRosetteGeo} receiveShadow>
          <meshStandardMaterial
            vertexColors
            normalMap={finePlaster.nor}
            normalScale={SAMPLE_STUCCO_NORMAL}
            roughnessMap={finePlaster.rough}
            roughness={0.82}
          />
        </mesh>
        {hoveredItem === 'Stuck-Rosette' && (
          <Html
            position={[0, 0.22, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Stuck-Rosette
            </div>
          </Html>
        )}
      </group>

      {/* QR Stand (x = +0.52) */}
      <group
        position={[0.52, 0.8805, 0.0]}
        rotation={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAnalogDigital();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('QR-Tafel');
          document.body.style.cursor = 'pointer';
          invalidate();
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
          invalidate();
        }}
      >
        <mesh position={[0, 0.011, 0]} receiveShadow>
          <boxGeometry args={[0.18, 0.022, 0.14]} />
          <meshStandardMaterial
            map={porphyryTex}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.28}
            metalness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.023, 0]}>
          <boxGeometry args={[0.184, 0.004, 0.144]} />
          <meshStandardMaterial map={giltBronzeTex} metalness={0.88} roughness={0.22} />
        </mesh>
        <group position={[0, 0.115, 0]} rotation={[-0.28, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.19, 0.19, 0.015]} />
            <meshStandardMaterial map={giltBronzeTex} metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.17, 0.17]} />
            <meshStandardMaterial map={qrTexture} roughness={0.48} />
          </mesh>
        </group>
        {hoveredItem === 'QR-Tafel' && (
          <Html
            position={[0, 0.3, 0]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Analog & Digital öffnen
            </div>
          </Html>
        )}
      </group>

      <InteractiveHintBadge
        position={[0, 0.72, 0.34]}
        label="Materialproben anklicken"
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onClick={() => onSelectSample('sample-marble')}
      />
    </group>
  );
}

export function ExhibitsWall3({
  stations,
  activeStationId,
  lightingMode,
  graphicsQuality,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onFocusPoint,
  onSelectMaterialSample,
  onOpenAnalogDigital,
}: ExhibitsWall3Props) {
  const marble = useMonolithicMarblePbr();
  const jacob = stations.find((s) => s.id === 'jacob-armstuhl')!;
  const valadier = stations.find((s) => s.id === 'valadier-kandelaber')!;
  const wedgwood = stations.find((s) => s.id === 'wedgwood-portland')!;

  const { podiumMarbleGeo, podiumBrassGeo } = useMemo(() => {
    const mGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(1.14, 0.055, 1.14), [0, 0.0275, 0], [0, 0, 0], '#F2ECE1'),
      transformGeometry(new THREE.BoxGeometry(1.06, 0.03, 1.06), [0, 0.07, 0], [0, 0, 0], '#EDE6D8'),
      transformGeometry(new THREE.BoxGeometry(0.98, 0.08, 0.98), [0, 0.125, 0], [0, 0, 0], '#E6DFD0'),
      transformGeometry(new THREE.BoxGeometry(1.08, 0.045, 1.08), [0, 0.1875, 0], [0, 0, 0], '#F4EFE5'),
    ]);
    const bGeo = mergeOwnedGeometries([
      transformGeometry(new THREE.BoxGeometry(1.0, 0.018, 1.0), [0, 0.125, 0]),
      transformGeometry(new THREE.BoxGeometry(1.0, 0.02, 1.0), [0, 0.22, 0]),
    ]);
    return { podiumMarbleGeo: mGeo, podiumBrassGeo: bGeo };
  }, []);

  useEffect(() => {
    return () => {
      podiumMarbleGeo.dispose();
      podiumBrassGeo.dispose();
    };
  }, [podiumBrassGeo, podiumMarbleGeo]);

  return (
    <group>
      {/* Station 5 (z = -3.2): Georges Jacob Armchair + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.36, -3.2]}
        rotationY={-Math.PI / 2}
        width={1.16}
        height={1.2}
        imageUrl={jacob.imageUrl}
        fallbackKey={jacob.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 5: Armstuhl (Fauteuil)"
        onClick={() => onSelectStation(jacob.id)}
      />

      <group position={[5.08, 0, -3.2]}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onFocusPoint([1.9, 1.65, -3.2], [5.08, 0.85, -3.2], 50);
          }}
        >
          <mesh geometry={podiumMarbleGeo} castShadow receiveShadow>
            <meshStandardMaterial
              vertexColors
              map={marble.diff}
              normalMap={marble.nor}
              roughnessMap={marble.rough}
              roughness={0.34}
            />
          </mesh>
          <mesh geometry={podiumBrassGeo}>
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.27} />
          </mesh>
        </group>

        <NormalizedGltfModel
          url="/assets/models/custom/armchair-jacob.glb"
          position={[0, 0.23, 0]}
          rotationY={-Math.PI / 2}
          targetHeight={0.95}
          targetMaxPlanarSpan={0.76}
          verticalAnchor="bottom"
          graphicsQuality={graphicsQuality}
          disableMeshRaycast
          fallback={
            <GeorgesJacobArmchairReplica
              position={[0, 0.23, 0]}
              rotationY={-Math.PI / 2}
            />
          }
        />
        {/* Invisible Hitbox (0 draw calls) */}
        <mesh
          position={[0, 0.705, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 5) return;
            onSelectStation(jacob.id);
          }}
          onPointerEnter={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerLeave={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <boxGeometry args={[0.76, 0.96, 0.74]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>

      <StationHotspot
        position={jacob.hotspotPosition}
        number={jacob.number}
        label={jacob.shortTitle}
        active={activeStationId === jacob.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(jacob.id)}
      />

      {/* Station 6 (z = 0.0): Luigi Valadier Candelabrum */}
      <FramedArtwork
        position={[6.0, 2.36, 0.0]}
        rotationY={-Math.PI / 2}
        width={1.4}
        height={1.12}
        imageUrl={valadier.imageUrl}
        fallbackKey={valadier.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 6: Fünfflammige Kandelaber"
        onClick={() => onSelectStation(valadier.id)}
      />
      <CandelabraPedestal
        position={[5.25, 0, 0.0]}
        lightingMode={lightingMode}
        graphicsQuality={graphicsQuality}
        onFocus={() => onFocusPoint([1.9, 1.65, 0.0], [5.25, 1.15, 0.0], 50)}
        onSelectStation={() => onSelectStation(valadier.id)}
      />
      <StationHotspot
        position={valadier.hotspotPosition}
        number={valadier.number}
        label={valadier.shortTitle}
        active={activeStationId === valadier.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(valadier.id)}
      />

      {/* Station 7 (z = +3.2): Wedgwood Portland Vase + Material & Sample Console */}
      <FramedArtwork
        position={[6.0, 2.36, 3.2]}
        rotationY={-Math.PI / 2}
        width={1.08}
        height={1.26}
        imageUrl={wedgwood.imageUrl}
        fallbackKey={wedgwood.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 7: Portland-Vase"
        onClick={() => onSelectStation(wedgwood.id)}
      />
      <MaterialStationConsole
        graphicsQuality={graphicsQuality}
        showMarkers={showMarkers}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onFocusConsole={() => onFocusPoint([3.0, 1.65, 3.2], [5.24, 0.96, 3.2], 50)}
        onSelectSample={onSelectMaterialSample}
        onOpenAnalogDigital={onOpenAnalogDigital}
      />
      <StationHotspot
        position={wedgwood.hotspotPosition}
        number={wedgwood.number}
        label={wedgwood.shortTitle}
        active={activeStationId === wedgwood.id}
        visible={showMarkers && !hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(wedgwood.id)}
      />
    </group>
  );
}
