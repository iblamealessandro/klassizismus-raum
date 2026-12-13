import { useCallback, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import { useMonolithicMarblePbr } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { FramedArtwork } from './FramedArtwork';
import { InteractiveHintBadge } from './InteractiveHintBadge';
import { NormalizedGltfModel } from './NormalizedGltfModel';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall3Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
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
        // Slightly warm matte white cameo reliefs so they never blow out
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
  phaseOffset,
  onClick,
}: {
  position: [number, number, number];
  lightingMode: LightingMode;
  phaseOffset: number;
  onClick: () => void;
}) {
  const marble = useMonolithicMarblePbr();
  const porphyryTexture = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const t = clock.getElapsedTime() + phaseOffset;
    const base = lightingMode === 'candlelight' ? 2.6 : 0.65;
    lightRef.current.intensity =
      base + Math.sin(t * 6.5) * (lightingMode === 'candlelight' ? 0.32 : 0.05);
  });

  const handleCandleTweaks = useMemo(() => {
    return (mesh: THREE.Mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      const name = (mat.name || '').toLowerCase();
      if (name.includes('flame')) {
        mat.emissive = new THREE.Color('#FFBA52');
        mat.emissiveIntensity = 3.2;
      } else if (!name.includes('candle')) {
        mat.color = new THREE.Color('#F0D596');
        mat.metalness = Math.max(mat.metalness ?? 0.8, 0.84);
        mat.roughness = Math.min(mat.roughness ?? 0.3, 0.28);
      }
    };
  }, []);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Profiled Cream-White Marble Foot (y = 0..0.60) */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.07, 0.56]} />
        <meshStandardMaterial
          color="#F2ECE1"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.092, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.49, 0.045, 0.49]} />
        <meshStandardMaterial
          color="#ECE5D8"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.325, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.41, 0.42, 0.41]} />
        <meshStandardMaterial
          color="#F0EAE0"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 0.565, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial
          color="#F4EFE6"
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.3}
        />
      </mesh>

      {/* Octagonal Gilt-Bronze Valadier Base (y = 0.60..0.65) */}
      <mesh position={[0, 0.625, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.205, 0.205, 0.05, 8]} />
        <meshStandardMaterial color="#C9A353" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* Deep-Red Veined Imperial Porphyry Cylinder & Ormolu Garland Rings (y = 0.65..0.98) */}
      <mesh position={[0, 0.675, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.178, 0.05, 32]} />
        <meshStandardMaterial
          map={porphyryTexture}
          normalMap={marble.nor}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={marble.rough}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 0.705, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.168, 0.013, 14, 36]} />
        <meshStandardMaterial color="#C9A353" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.83, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.156, 0.162, 0.24, 36]} />
        <meshStandardMaterial
          map={porphyryTexture}
          normalMap={marble.nor}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={marble.rough}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.955, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.158, 0.011, 12, 36]} />
        <meshStandardMaterial color="#C9A353" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.97, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.155, 0.158, 0.02, 32]} />
        <meshStandardMaterial
          map={porphyryTexture}
          normalMap={marble.nor}
          roughness={0.3}
        />
      </mesh>

      {/* Poly Haven Multi-Arm Brass Candelabra (brass_candleholder_03) at y = 0.98 */}
      <NormalizedGltfModel
        url="/assets/models/brass_candleholders/brass_candleholders_1k.gltf"
        nodeName="brass_candleholder_03"
        position={[0, 0.98, 0]}
        targetHeight={0.82}
        targetMaxPlanarSpan={0.44}
        verticalAnchor="bottom"
        rotationY={-Math.PI / 2}
        materialTweaks={handleCandleTweaks}
      />

      {/* Warm Candlelight Glow */}
      <pointLight
        ref={lightRef}
        position={[0, 1.86, 0]}
        color="#FFC470"
        intensity={lightingMode === 'candlelight' ? 2.6 : 0.65}
        distance={5.5}
        decay={1.8}
      />
    </group>
  );
}

function MaterialStationConsole({
  showMarkers,
  hideLabels,
  highContrast,
  onSelectSample,
  onSelectPortland,
  onOpenAnalogDigital,
}: {
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectSample: (id: MaterialSampleId) => void;
  onSelectPortland: () => void;
  onOpenAnalogDigital: () => void;
}) {
  const marble = useMonolithicMarblePbr();
  const qrTexture = useMemo(() => getProceduralCanvasTexture('qr-board'), []);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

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

  // Console sits on floor at [5.22, 0, 2.65], facing -X; tabletop height normalized to y = 0.88
  return (
    <group position={[5.22, 0, 2.65]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Poly Haven ClassicConsole_01 */}
      <NormalizedGltfModel
        url="/assets/models/ClassicConsole_01/ClassicConsole_01_1k.gltf"
        position={[0, 0, 0]}
        targetHeight={0.88}
        targetMaxPlanarSpan={1.58}
        verticalAnchor="bottom"
      />

      {/* Sample 1: Polished Carrara Marble Block */}
      <group
        position={[-0.48, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-marble');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Carrara-Marmor');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.068, 0]} castShadow>
          <boxGeometry args={[0.14, 0.09, 0.12]} />
          <meshStandardMaterial
            color="#F2EDE4"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.22}
          />
        </mesh>
        {hoveredItem === 'Carrara-Marmor' && (
          <Html position={[0, 0.22, 0]} center zIndexRange={[15, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Carrara-Marmor
            </div>
          </Html>
        )}
      </group>

      {/* Sample 2: Half-Gilded Walnut Profile */}
      <group
        position={[-0.18, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-gilded-wood');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Vergoldetes Nussbaumholz');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <mesh position={[-0.034, 0.055, 0]} castShadow>
          <boxGeometry args={[0.068, 0.06, 0.12]} />
          <meshStandardMaterial color="#583B24" roughness={0.6} />
        </mesh>
        <mesh position={[0.036, 0.055, 0]} castShadow>
          <boxGeometry args={[0.068, 0.06, 0.12]} />
          <meshStandardMaterial color="#D4AF5A" metalness={0.86} roughness={0.2} />
        </mesh>
        {hoveredItem === 'Vergoldetes Nussbaumholz' && (
          <Html position={[0, 0.22, 0]} center zIndexRange={[15, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Vergoldetes Nussbaumholz
            </div>
          </Html>
        )}
      </group>

      {/* Sample 3: Molded Stucco Rosette */}
      <group
        position={[0.12, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-stucco');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Stuck-Rosette');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.044, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.08, 0.04, 18]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.034, 0.045, 0.022, 14]} />
          <meshStandardMaterial color="#EFE9DD" roughness={0.8} />
        </mesh>
        {hoveredItem === 'Stuck-Rosette' && (
          <Html position={[0, 0.22, 0]} center zIndexRange={[15, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Materialprobe: Stuck-Rosette
            </div>
          </Html>
        )}
      </group>

      {/* Sample 4: Real 3D Scan of the Portland Vase (Matte Wedgwood Midnight-Blue / Black-Blue) */}
      <group
        position={[0.42, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-jasperware');
          onSelectPortland();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('Portland-Vase');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <NormalizedGltfModel
          url="/assets/models/sketchfab/portland-vase.glb"
          position={[0, 0.024, 0]}
          targetHeight={0.26}
          targetMaxPlanarSpan={0.18}
          verticalAnchor="bottom"
          materialTweaks={tweakPortlandVaseMaterial}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/brass_vase_03/brass_vase_03_1k.gltf"
              position={[0, 0.024, 0]}
              targetHeight={0.26}
              verticalAnchor="bottom"
            />
          }
        />
        {hoveredItem === 'Portland-Vase' && (
          <Html position={[0, 0.36, 0]} center zIndexRange={[15, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Jasperware: Portland-Vase (Station 7)
            </div>
          </Html>
        )}
      </group>

      {/* Minimalist Brushed-Brass QR Stand */}
      <group
        position={[0.64, 0.88, 0.05]}
        rotation={[0, -0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAnalogDigital();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('QR-Tafel');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredItem(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.01, 0]}>
          <boxGeometry args={[0.16, 0.02, 0.11]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
        </mesh>
        <group position={[0, 0.11, 0]} rotation={[-0.32, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.19, 0.19, 0.015]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.009]}>
            <planeGeometry args={[0.17, 0.17]} />
            <meshStandardMaterial map={qrTexture} roughness={0.48} />
          </mesh>
        </group>
        {hoveredItem === 'QR-Tafel' && (
          <Html position={[0, 0.3, 0]} center zIndexRange={[15, 0]}>
            <div className="pointer-events-none whitespace-nowrap rounded-md border border-[#B8965A]/70 bg-[#181B20]/92 px-2 py-0.5 text-[11px] font-semibold text-[#F7F4EE] shadow-lg select-none">
              Analog & Digital öffnen
            </div>
          </Html>
        )}
      </group>

      {/* Discreet Toggleable Hint Badge for the 4 Material Samples */}
      <InteractiveHintBadge
        position={[-0.14, 0.72, 0.34]}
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
  showMarkers,
  hideLabels,
  highContrast,
  onSelectStation,
  onSelectMaterialSample,
  onOpenAnalogDigital,
}: ExhibitsWall3Props) {
  const marble = useMonolithicMarblePbr();
  const jacob = stations.find((s) => s.id === 'jacob-armstuhl')!;
  const valadier = stations.find((s) => s.id === 'valadier-kandelaber')!;
  const wedgwood = stations.find((s) => s.id === 'wedgwood-portland')!;

  const tweakArmchairMaterial = useMemo(() => {
    return (mesh: THREE.Mesh) => {
      const oldMat = mesh.material as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
      if (!oldMat) return;
      if (oldMat.type === 'MeshBasicMaterial') {
        mesh.material = new THREE.MeshStandardMaterial({
          map: oldMat.map,
          roughness: 0.62,
          metalness: 0.1,
          side: THREE.DoubleSide,
        });
      }
    };
  }, []);

  return (
    <group>
      {/* Station 5: Georges Jacob Armchair + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.25, -2.65]}
        rotationY={-Math.PI / 2}
        width={1.16}
        height={1.2}
        imageUrl={jacob.imageUrl}
        fallbackKey={jacob.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 5: Armstuhl (Fauteuil)"
        onClick={() => onSelectStation(jacob.id)}
      />

      <group
        position={[5.05, 0, -2.65]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(jacob.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Multi-Tiered Profiled Carrara Marble & Gilt-Brass Display Podium (y = 0..0.23) */}
        <mesh position={[0, 0.0275, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.14, 0.055, 1.14]} />
          <meshStandardMaterial
            color="#F2ECE1"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.36}
          />
        </mesh>
        <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 0.03, 1.06]} />
          <meshStandardMaterial
            color="#EDE6D8"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.08, 0.98]} />
          <meshStandardMaterial
            color="#E6DFD0"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.36}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow>
          <boxGeometry args={[1.0, 0.018, 1.0]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.84} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.1875, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.045, 1.08]} />
          <meshStandardMaterial
            color="#F4EFE5"
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.02, 1.0]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.8} roughness={0.28} />
        </mesh>

        {/* Sketchfab Louis XVI Armchair Scan (Lit PBR conversion for authentic shading) */}
        <NormalizedGltfModel
          url="/assets/models/sketchfab/louis-armchair.glb"
          position={[0, 0.23, 0]}
          targetHeight={0.96}
          targetMaxPlanarSpan={0.84}
          verticalAnchor="bottom"
          rotationY={0}
          materialTweaks={tweakArmchairMaterial}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/ArmChair_01/ArmChair_01_1k.gltf"
              position={[0, 0.23, 0]}
              targetHeight={0.96}
              targetMaxPlanarSpan={0.84}
              verticalAnchor="bottom"
              rotationY={-Math.PI / 2}
            />
          }
        />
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

      {/* Station 6: Luigi Valadier Candelabras + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.22, 0.0]}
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
        position={[5.22, 0, -1.08]}
        lightingMode={lightingMode}
        phaseOffset={0}
        onClick={() => onSelectStation(valadier.id)}
      />
      <CandelabraPedestal
        position={[5.22, 0, 1.08]}
        lightingMode={lightingMode}
        phaseOffset={2.1}
        onClick={() => onSelectStation(valadier.id)}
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

      {/* Station 7: Wedgwood Portland Vase + Material & Sample Console */}
      <FramedArtwork
        position={[6.0, 2.25, 2.65]}
        rotationY={-Math.PI / 2}
        width={1.2}
        height={1.2}
        imageUrl={wedgwood.imageUrl}
        fallbackKey={wedgwood.fallbackKey}
        lightingMode={lightingMode}
        tooltipLabel="Station 7: Portland-Vase"
        onClick={() => onSelectStation(wedgwood.id)}
      />
      <MaterialStationConsole
        showMarkers={showMarkers}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelectSample={onSelectMaterialSample}
        onSelectPortland={() => onSelectStation(wedgwood.id)}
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
