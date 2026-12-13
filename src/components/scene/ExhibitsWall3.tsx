import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ExhibitStation,
  LightingMode,
  MaterialSampleId,
  StationId,
} from '../../types/museum';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { FramedArtwork } from './FramedArtwork';
import { StationHotspot } from './StationHotspot';

interface ExhibitsWall3Props {
  stations: ExhibitStation[];
  activeStationId: StationId | null;
  lightingMode: LightingMode;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
  onSelectMaterialSample: (id: MaterialSampleId) => void;
  onOpenAnalogDigital: () => void;
}

function NeoclassicalArmchair({ onClick }: { onClick: () => void }) {
  // Podium sits at y = 0..0.16; Chair sits on top y = 0.16..1.18, facing -X
  const gold = '#C7A258';
  const silk = '#EFE8D8';
  return (
    <group
      position={[5.0, 0, -2.6]}
      rotation={[0, -Math.PI / 2, 0]}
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
      {/* Low display podium (y = 0..0.16) */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.16, 0.96]} />
        <meshStandardMaterial color="#E6DFD2" roughness={0.62} />
      </mesh>

      {/* Chair starts at y = 0.16 */}
      <group position={[0, 0.16, 0]}>
        {/* 4 Straight Fluted Tapered Legs */}
        {[
          [-0.25, 0.2, 0.23],
          [0.25, 0.2, 0.23],
          [-0.25, 0.2, -0.23],
          [0.25, 0.2, -0.23],
        ].map(([lx, ly, lz], idx) => (
          <mesh key={idx} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.026, 0.017, 0.4, 12]} />
            <meshStandardMaterial color={gold} metalness={0.72} roughness={0.3} />
          </mesh>
        ))}

        {/* Carved Seat Rail & Cushion */}
        <mesh position={[0, 0.41, 0]} castShadow>
          <boxGeometry args={[0.58, 0.07, 0.54]} />
          <meshStandardMaterial color={gold} metalness={0.72} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.46, 0.01]} castShadow>
          <boxGeometry args={[0.52, 0.07, 0.48]} />
          <meshStandardMaterial color={silk} roughness={0.72} />
        </mesh>

        {/* Armrest Supports & Padded Armrests */}
        {[-0.27, 0.27].map((ax) => (
          <group key={ax}>
            <mesh position={[ax, 0.56, 0.19]} castShadow>
              <cylinderGeometry args={[0.018, 0.02, 0.24, 10]} />
              <meshStandardMaterial color={gold} metalness={0.72} roughness={0.3} />
            </mesh>
            <mesh position={[ax, 0.67, 0.0]} castShadow>
              <boxGeometry args={[0.055, 0.04, 0.46]} />
              <meshStandardMaterial color={gold} metalness={0.72} roughness={0.3} />
            </mesh>
            <mesh position={[ax, 0.7, -0.01]} castShadow>
              <boxGeometry args={[0.058, 0.032, 0.28]} />
              <meshStandardMaterial color={silk} roughness={0.72} />
            </mesh>
          </group>
        ))}

        {/* Backrest Posts */}
        {[-0.23, 0.23].map((bx) => (
          <mesh key={bx} position={[bx, 0.63, -0.23]} castShadow>
            <cylinderGeometry args={[0.02, 0.022, 0.42, 10]} />
            <meshStandardMaterial color={gold} metalness={0.72} roughness={0.3} />
          </mesh>
        ))}

        {/* Oval Medallion Backrest */}
        <group position={[0, 0.84, -0.23]}>
          <mesh rotation={[0, 0, 0]} scale={[0.92, 1.15, 1]} castShadow>
            <torusGeometry args={[0.24, 0.028, 12, 28]} />
            <meshStandardMaterial color={gold} metalness={0.74} roughness={0.28} />
          </mesh>
          <mesh scale={[0.9, 1.12, 0.25]} castShadow>
            <sphereGeometry args={[0.23, 24, 20]} />
            <meshStandardMaterial color={silk} roughness={0.74} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function CandelabraUnit({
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
  const porphyryTexture = useMemo(() => getProceduralCanvasTexture('red-porphyry'), []);
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lightRef = useRef<THREE.PointLight>(null);

  const armOffsets: [number, number, number][] = [
    [0, 0.88, 0],
    [-0.18, 0.82, 0],
    [0.18, 0.82, 0],
    [0, 0.82, -0.18],
    [0, 0.82, 0.18],
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phaseOffset;
    flameRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const flicker = 1 + Math.sin(t * 7.5 + idx * 1.9) * 0.14 + Math.cos(t * 11 + idx) * 0.07;
      mesh.scale.set(1, flicker, 1);
    });
    if (lightRef.current) {
      const baseIntensity = lightingMode === 'candlelight' ? 2.4 : 0.7;
      lightRef.current.intensity =
        baseIntensity + Math.sin(t * 6.5) * (lightingMode === 'candlelight' ? 0.28 : 0.06);
    }
  });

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
      {/* Cream museum pedestal (y = 0..0.76) */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.76, 0.46]} />
        <meshStandardMaterial color="#EFEBE0" roughness={0.58} />
      </mesh>

      {/* Red Porphyry Plinth (y = 0.76..0.98) */}
      <mesh position={[0, 0.87, 0]} castShadow>
        <boxGeometry args={[0.3, 0.22, 0.3]} />
        <meshStandardMaterial map={porphyryTexture} roughness={0.35} />
      </mesh>

      {/* Gilded Bronze Candelabra Shaft (starts at y = 0.98) */}
      <group position={[0, 0.98, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.12, 0.12, 16]} />
          <meshStandardMaterial color="#C8A252" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.055, 0.65, 16]} />
          <meshStandardMaterial color="#C8A252" metalness={0.82} roughness={0.24} />
        </mesh>

        {/* 4 Horizontal Branches */}
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.38, 0.022, 0.022]} />
          <meshStandardMaterial color="#C8A252" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.022, 0.022, 0.38]} />
          <meshStandardMaterial color="#C8A252" metalness={0.82} roughness={0.24} />
        </mesh>

        {/* 5 Candles & Animated Flames */}
        {armOffsets.map(([ax, ay, az], idx) => (
          <group key={idx} position={[ax, ay, az]}>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.032, 0.022, 0.03, 12]} />
              <meshStandardMaterial color="#C8A252" metalness={0.82} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.14, 10]} />
              <meshStandardMaterial color="#FAF6EC" roughness={0.5} />
            </mesh>
            <mesh
              ref={(el) => {
                flameRefs.current[idx] = el;
              }}
              position={[0, 0.095, 0]}
            >
              <coneGeometry args={[0.015, 0.052, 8]} />
              <meshBasicMaterial color="#FFB84D" />
            </mesh>
          </group>
        ))}

        <pointLight
          ref={lightRef}
          position={[0, 0.95, 0]}
          color="#FFC878"
          intensity={lightingMode === 'candlelight' ? 2.4 : 0.7}
          distance={5.5}
          decay={1.8}
        />
      </group>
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
  const marbleTexture = useMemo(() => getProceduralCanvasTexture('carrara-marble'), []);
  const qrTexture = useMemo(() => getProceduralCanvasTexture('qr-board'), []);

  // Console sits on floor y = 0; tabletop top surface is y = 0.87
  return (
    <group position={[5.1, 0, 2.6]} rotation={[0, -Math.PI / 2, 0]}>
      {/* 4 Tapered Neoclassical Console Legs (y = 0..0.82) */}
      {[
        [-0.78, 0.41, 0.24],
        [0.78, 0.41, 0.24],
        [-0.78, 0.41, -0.24],
        [0.78, 0.41, -0.24],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.032, 0.02, 0.82, 12]} />
          <meshStandardMaterial color="#5A422B" roughness={0.52} />
        </mesh>
      ))}

      {/* Apron & Tabletop (y = 0.80..0.87) */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[1.66, 0.08, 0.56]} />
        <meshStandardMaterial color="#4D3723" roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.845, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.05, 0.64]} />
        <meshStandardMaterial map={marbleTexture} roughness={0.36} />
      </mesh>

      {/* Sample 1: Carrara Marble Block */}
      <group
        position={[-0.56, 0.87, 0.02]}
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
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.22]} />
          <meshStandardMaterial color="#252A32" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.16, 0.1, 0.14]} />
          <meshStandardMaterial map={marbleTexture} roughness={0.22} />
        </mesh>
      </group>

      {/* Sample 2: Gilded Walnut Wood */}
      <group
        position={[-0.2, 0.87, 0.02]}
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
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.22]} />
          <meshStandardMaterial color="#252A32" roughness={0.7} />
        </mesh>
        <mesh position={[-0.038, 0.06, 0]} castShadow>
          <boxGeometry args={[0.08, 0.06, 0.14]} />
          <meshStandardMaterial color="#5C4028" roughness={0.62} />
        </mesh>
        <mesh position={[0.042, 0.06, 0]} castShadow>
          <boxGeometry args={[0.08, 0.06, 0.14]} />
          <meshStandardMaterial color="#D4AF5A" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Sample 3: White Stucco Rosette */}
      <group
        position={[0.16, 0.87, 0.02]}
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
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.22]} />
          <meshStandardMaterial color="#252A32" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.052, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.09, 0.044, 16]} />
          <meshStandardMaterial color="#F1EDE4" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.038, 0.05, 0.024, 12]} />
          <meshStandardMaterial color="#FAF7F0" roughness={0.72} />
        </mesh>
      </group>

      {/* Sample 4: Blue-black Jasperware Vase with White Relief Band */}
      <group
        position={[0.52, 0.87, 0.02]}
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
        <mesh position={[0, 0.015, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.22]} />
          <meshStandardMaterial color="#252A32" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.048, 0.22, 20]} />
          <meshStandardMaterial color="#1F2735" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.071, 0.068, 0.065, 20]} />
          <meshStandardMaterial color="#F5F2EA" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.265, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.036, 0.05, 18]} />
          <meshStandardMaterial color="#1F2735" roughness={0.82} />
        </mesh>
      </group>

      {/* Tilted QR Code Stand on right side of console */}
      <group
        position={[0.76, 0.87, 0.05]}
        rotation={[0, -0.35, 0]}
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
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.2, 0.03, 0.14]} />
          <meshStandardMaterial color="#181B20" roughness={0.5} />
        </mesh>
        <group position={[0, 0.14, 0]} rotation={[-0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.24, 0.02]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.21, 0.21]} />
            <meshStandardMaterial map={qrTexture} roughness={0.5} />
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
  hideLabels,
  highContrast,
  onSelectStation,
  onSelectMaterialSample,
  onOpenAnalogDigital,
}: ExhibitsWall3Props) {
  const jacob = stations.find((s) => s.id === 'jacob-armstuhl')!;
  const valadier = stations.find((s) => s.id === 'valadier-kandelaber')!;
  const wedgwood = stations.find((s) => s.id === 'wedgwood-portland')!;

  return (
    <group>
      {/* Station 5: Georges Jacob Armchair + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.25, -2.6]}
        rotationY={-Math.PI / 2}
        width={1.16}
        height={1.2}
        imageUrl={jacob.imageUrl}
        fallbackKey={jacob.fallbackKey}
        onClick={() => onSelectStation(jacob.id)}
      />
      <NeoclassicalArmchair onClick={() => onSelectStation(jacob.id)} />
      <StationHotspot
        position={jacob.hotspotPosition}
        number={jacob.number}
        label={jacob.shortTitle}
        active={activeStationId === jacob.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(jacob.id)}
      />

      {/* Station 6: Luigi Valadier Candelabras + Framed Artwork */}
      <FramedArtwork
        position={[6.0, 2.15, 0.0]}
        rotationY={-Math.PI / 2}
        width={1.4}
        height={1.12}
        imageUrl={valadier.imageUrl}
        fallbackKey={valadier.fallbackKey}
        onClick={() => onSelectStation(valadier.id)}
      />
      <CandelabraUnit
        position={[5.22, 0, -1.08]}
        lightingMode={lightingMode}
        phaseOffset={0}
        onClick={() => onSelectStation(valadier.id)}
      />
      <CandelabraUnit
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
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(valadier.id)}
      />

      {/* Station 7: Wedgwood Portland Vase + Material & Sample Console */}
      <FramedArtwork
        position={[6.0, 2.25, 2.6]}
        rotationY={-Math.PI / 2}
        width={1.48}
        height={1.14}
        imageUrl={wedgwood.imageUrl}
        fallbackKey={wedgwood.fallbackKey}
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
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(wedgwood.id)}
      />
    </group>
  );
}
