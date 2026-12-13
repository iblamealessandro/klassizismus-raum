import { useMemo } from 'react';
import type { ExhibitStation, StationId } from '../../types/museum';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { StationHotspot } from './StationHotspot';

interface CenterPiecesProps {
  station8: ExhibitStation;
  activeStationId: StationId | null;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectStation: (id: StationId) => void;
}

export function CenterPieces({
  station8,
  activeStationId,
  hideLabels,
  highContrast,
  onSelectStation,
}: CenterPiecesProps) {
  const marbleTexture = useMemo(() => getProceduralCanvasTexture('carrara-marble'), []);

  return (
    <group>
      {/* Station 8: Schadow Prinzessinnengruppe at (x = 0, z = -0.8), resting at y = 0 */}
      <group
        position={[0, 0, -0.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(station8.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Stepped White Marble Pedestal (y = 0..1.06) */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.12, 0.88]} />
          <meshStandardMaterial map={marbleTexture} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.84, 0.72]} />
          <meshStandardMaterial map={marbleTexture} roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.1, 0.8]} />
          <meshStandardMaterial map={marbleTexture} roughness={0.35} />
        </mesh>

        {/* Brass Museum Plaque on Pedestal Front */}
        <mesh position={[0, 0.62, 0.365]}>
          <boxGeometry args={[0.38, 0.14, 0.015]} />
          <meshStandardMaterial color="#C4A05A" metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Stylized Carrara Marble Double Sculpture (y = 1.06..2.40) */}
        <group position={[0, 1.06, 0]}>
          {/* Plinth */}
          <mesh position={[0, 0.04, 0]} castShadow>
            <boxGeometry args={[0.84, 0.08, 0.56]} />
            <meshStandardMaterial color="#F7F5F0" roughness={0.28} />
          </mesh>

          {/* Left Princess (Luise, taller, slight inward lean) */}
          <group position={[-0.17, 0.08, 0.01]} rotation={[0, 0.14, -0.04]}>
            {/* Draped Empire Skirt */}
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.21, 0.84, 18]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.26} />
            </mesh>
            {/* Torso */}
            <mesh position={[0, 0.94, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 0.28, 16]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            {/* Shoulders & Arm reaching toward sister */}
            <mesh position={[0.12, 0.98, 0.04]} rotation={[0, 0, -0.65]} castShadow>
              <cylinderGeometry args={[0.04, 0.045, 0.28, 12]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            {/* Neck & Head */}
            <mesh position={[0, 1.13, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.09, 12]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.24, 0.01]} castShadow>
              <sphereGeometry args={[0.095, 20, 20]} />
              <meshStandardMaterial color="#FAF8F3" roughness={0.22} />
            </mesh>
            {/* Classical Hair Knot */}
            <mesh position={[0, 1.29, -0.06]}>
              <sphereGeometry args={[0.052, 14, 14]} />
              <meshStandardMaterial color="#F4F1EA" roughness={0.28} />
            </mesh>
          </group>

          {/* Right Princess (Friederike, slightly shorter, leaning gently) */}
          <group position={[0.16, 0.08, 0.02]} rotation={[0, -0.16, 0.06]}>
            <mesh position={[0, 0.39, 0]} castShadow>
              <cylinderGeometry args={[0.125, 0.2, 0.78, 18]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.26} />
            </mesh>
            <mesh position={[0, 0.88, 0]} castShadow>
              <cylinderGeometry args={[0.105, 0.125, 0.26, 16]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            {/* Arm resting warmly near sister */}
            <mesh position={[-0.12, 0.92, 0.05]} rotation={[0, 0, 0.72]} castShadow>
              <cylinderGeometry args={[0.038, 0.044, 0.26, 12]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.06, 0]}>
              <cylinderGeometry args={[0.042, 0.052, 0.09, 12]} />
              <meshStandardMaterial color="#F9F7F2" roughness={0.24} />
            </mesh>
            <mesh position={[0, 1.17, 0.01]} castShadow>
              <sphereGeometry args={[0.09, 20, 20]} />
              <meshStandardMaterial color="#FAF8F3" roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.22, -0.055]}>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color="#F4F1EA" roughness={0.28} />
            </mesh>
          </group>
        </group>
      </group>

      <StationHotspot
        position={station8.hotspotPosition}
        number={station8.number}
        label={station8.shortTitle}
        active={activeStationId === station8.id}
        hideLabels={hideLabels}
        highContrast={highContrast}
        onSelect={() => onSelectStation(station8.id)}
      />

      {/* Neoclassical Upholstered Museum Bench at (x = 0, z = +1.8), resting at y = 0 */}
      <group position={[0, 0, 1.8]}>
        {/* 6 Fluted Walnut Legs (y = 0..0.34) */}
        {[
          [-0.9, 0.17, -0.25],
          [0, 0.17, -0.25],
          [0.9, 0.17, -0.25],
          [-0.9, 0.17, 0.25],
          [0, 0.17, 0.25],
          [0.9, 0.17, 0.25],
        ].map(([lx, ly, lz], idx) => (
          <mesh key={idx} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.034, 0.022, 0.34, 12]} />
            <meshStandardMaterial color="#4A3523" roughness={0.5} />
          </mesh>
        ))}

        {/* Apron Frame (y = 0.34..0.41) */}
        <mesh position={[0, 0.375, 0]} castShadow>
          <boxGeometry args={[2.06, 0.07, 0.66]} />
          <meshStandardMaterial color="#4A3523" roughness={0.5} />
        </mesh>

        {/* Gold Rosettes along front & back apron */}
        {[-0.9, 0, 0.9].map((rx) => (
          <group key={rx}>
            <mesh position={[rx, 0.375, 0.335]}>
              <cylinderGeometry args={[0.026, 0.026, 0.012, 12]} />
              <meshStandardMaterial color="#C4A05A" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[rx, 0.375, -0.335]}>
              <cylinderGeometry args={[0.026, 0.026, 0.012, 12]} />
              <meshStandardMaterial color="#C4A05A" metalness={0.75} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Velvet Cushion (y = 0.41..0.52) */}
        <mesh position={[0, 0.465, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.02, 0.11, 0.64]} />
          <meshStandardMaterial color="#6D323A" roughness={0.82} />
        </mesh>

        {/* Side Bolsters */}
        {[-0.94, 0.94].map((bx) => (
          <mesh
            key={bx}
            position={[bx, 0.56, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.07, 0.07, 0.58, 16]} />
            <meshStandardMaterial color="#6D323A" roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
