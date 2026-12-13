import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import { usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { FramedArtwork } from './FramedArtwork';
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
  const marble = usePbrTextureSet('marble_01', 1, 1);
  const porphyryTexture = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const t = clock.getElapsedTime() + phaseOffset;
    const base = lightingMode === 'candlelight' ? 2.6 : 0.7;
    lightRef.current.intensity =
      base + Math.sin(t * 6.5) * (lightingMode === 'candlelight' ? 0.32 : 0.06);
  });

  const handleCandleTweaks = useMemo(() => {
    return (mesh: THREE.Mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      if (mat.name && mat.name.toLowerCase().includes('flame')) {
        mat.emissive = new THREE.Color('#FFBA52');
        mat.emissiveIntensity = 3.2;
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
      {/* Stepped Carrara Marble Base (y = 0..0.74) */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.08, 0.52]} />
        <meshStandardMaterial
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0.41, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.66, 0.44]} />
        <meshStandardMaterial
          map={marble.diff}
          normalMap={marble.nor}
          roughnessMap={marble.rough}
          roughness={0.32}
        />
      </mesh>

      {/* Red Porphyry Plinth (y = 0.74..0.94) */}
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.2, 0.32]} />
        <meshStandardMaterial map={porphyryTexture} roughness={0.3} />
      </mesh>

      {/* Poly Haven Multi-Arm Brass Candelabra (brass_candleholder_03) at y = 0.94 */}
      <NormalizedGltfModel
        url="/assets/models/brass_candleholders/brass_candleholders_1k.gltf"
        nodeName="brass_candleholder_03"
        position={[0, 0.94, 0]}
        targetHeight={0.82}
        targetMaxPlanarSpan={0.44}
        verticalAnchor="bottom"
        rotationY={-Math.PI / 2}
        materialTweaks={handleCandleTweaks}
      />

      {/* Warm Candlelight Glow */}
      <pointLight
        ref={lightRef}
        position={[0, 1.82, 0]}
        color="#FFC470"
        intensity={lightingMode === 'candlelight' ? 2.6 : 0.7}
        distance={5.5}
        decay={1.8}
      />
    </group>
  );
}

function MaterialStationConsole({
  onSelectSample,
  onSelectPortland,
  onOpenAnalogDigital,
}: {
  onSelectSample: (id: MaterialSampleId) => void;
  onSelectPortland: () => void;
  onOpenAnalogDigital: () => void;
}) {
  const marble = usePbrTextureSet('marble_01', 1, 1);
  const qrTexture = useMemo(() => getProceduralCanvasTexture('qr-board'), []);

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
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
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
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Sample 2: Half-Gilded Walnut Profile */}
      <group
        position={[-0.18, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-gilded-wood');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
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
      </group>

      {/* Sample 3: Molded Stucco Rosette */}
      <group
        position={[0.12, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-stucco');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.012, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.18]} />
          <meshStandardMaterial color="#1F242C" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.044, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.08, 0.04, 18]} />
          <meshStandardMaterial color="#F1EDE4" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.034, 0.045, 0.022, 14]} />
          <meshStandardMaterial color="#FAF7F0" roughness={0.72} />
        </mesh>
      </group>

      {/* Sample 4: Real 3D Scan of the Portland Vase (Sketchfab) */}
      <group
        position={[0.42, 0.88, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSample('sample-jasperware');
          onSelectPortland();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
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
          fallback={
            <NormalizedGltfModel
              url="/assets/models/brass_vase_03/brass_vase_03_1k.gltf"
              position={[0, 0.024, 0]}
              targetHeight={0.26}
              verticalAnchor="bottom"
            />
          }
        />
      </group>

      {/* Minimalist Brushed-Brass QR Stand */}
      <group
        position={[0.64, 0.88, 0.05]}
        rotation={[0, -0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOpenAnalogDigital();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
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
      </group>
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
  const marble = usePbrTextureSet('marble_01', 1, 1);
  const jacob = stations.find((s) => s.id === 'jacob-armstuhl')!;
  const valadier = stations.find((s) => s.id === 'valadier-kandelaber')!;
  const wedgwood = stations.find((s) => s.id === 'wedgwood-portland')!;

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
        {/* Low Carrara Marble & Brass Display Podium (y = 0..0.16) */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 0.12, 1.06]} />
          <meshStandardMaterial
            map={marble.diff}
            normalMap={marble.nor}
            roughnessMap={marble.rough}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.04, 1.0]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Sketchfab Louis XVI Armchair Scan (Fallback: Poly Haven ArmChair_01) */}
        <NormalizedGltfModel
          url="/assets/models/sketchfab/louis-armchair.glb"
          position={[0, 0.16, 0]}
          targetHeight={0.96}
          targetMaxPlanarSpan={0.84}
          verticalAnchor="bottom"
          rotationY={0}
          fallback={
            <NormalizedGltfModel
              url="/assets/models/ArmChair_01/ArmChair_01_1k.gltf"
              position={[0, 0.16, 0]}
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
        onClick={() => onSelectStation(wedgwood.id)}
      />
      <MaterialStationConsole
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
