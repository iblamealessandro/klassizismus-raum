import { useMemo } from 'react';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';

interface RoomArchitectureProps {
  onSelectCeiling: () => void;
  onSelectWallText: () => void;
  highContrast: boolean;
}

const WALL_COLOR = '#566873';
const TRIM_COLOR = '#EDE7DC';
const CEILING_COLOR = '#F3EFE6';
const GOLD_COLOR = '#C4A05A';

function Pilaster({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base */}
      <mesh position={[0, 0.24, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.48, 0.1]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      {/* Fluted Shaft */}
      <mesh position={[0, 2.42, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 3.88, 0.08]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.65} />
      </mesh>
      {[-0.09, -0.03, 0.03, 0.09].map((fx) => (
        <mesh key={fx} position={[fx, 2.42, 0.082]}>
          <boxGeometry args={[0.02, 3.62, 0.01]} />
          <meshStandardMaterial color="#D8D0C2" roughness={0.75} />
        </mesh>
      ))}
      {/* Capital */}
      <mesh position={[0, 4.42, 0.055]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.2, 0.11]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.35, 0.075]}>
        <boxGeometry args={[0.34, 0.04, 0.08]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.65} roughness={0.35} />
      </mesh>
    </group>
  );
}

function WallPanelMolding({
  position,
  rotationY = 0,
  width,
  height,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
}) {
  const barThickness = 0.045;
  const barDepth = 0.018;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Top */}
      <mesh position={[0, height / 2, barDepth / 2]}>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.65} />
      </mesh>
      {/* Bottom */}
      <mesh position={[0, -height / 2, barDepth / 2]}>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.65} />
      </mesh>
      {/* Left */}
      <mesh position={[-width / 2, 0, barDepth / 2]}>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.65} />
      </mesh>
      {/* Right */}
      <mesh position={[width / 2, 0, barDepth / 2]}>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.65} />
      </mesh>
    </group>
  );
}

export function RoomArchitecture({
  onSelectCeiling,
  onSelectWallText,
  highContrast,
}: RoomArchitectureProps) {
  const parquetTexture = useMemo(() => getProceduralCanvasTexture('parquet-floor'), []);
  const plaqueTexture = useMemo(() => getProceduralCanvasTexture('ceiling-plaque'), []);

  const cofferCentersX = [-3.6, 0, 3.6];
  const cofferCentersZ = [-3.0, 0, 3.0];

  return (
    <group>
      {/* Floor at y = 0 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial
          map={parquetTexture}
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>

      {/* Main Walls (Inner faces at X = +/-6, Z = +/-5, height 4.8) */}
      {/* North Wall (Wall 2, z = -5.0) */}
      <mesh position={[0, 2.4, -5.1]} receiveShadow>
        <boxGeometry args={[12.4, 4.8, 0.2]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.82} />
      </mesh>
      {/* South Wall (z = +5.0) */}
      <mesh position={[0, 2.4, 5.1]} receiveShadow>
        <boxGeometry args={[12.4, 4.8, 0.2]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.82} />
      </mesh>
      {/* West Wall (Wall 1, x = -6.0) */}
      <mesh position={[-6.1, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4.8, 10.4]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.82} />
      </mesh>
      {/* East Wall (Wall 3, x = +6.0) */}
      <mesh position={[6.1, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4.8, 10.4]} />
        <meshStandardMaterial color={WALL_COLOR} roughness={0.82} />
      </mesh>

      {/* Baseboards (y = 0..0.28) */}
      <mesh position={[0, 0.14, -4.98]} receiveShadow>
        <boxGeometry args={[12, 0.28, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.14, 4.98]} receiveShadow>
        <boxGeometry args={[12, 0.28, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      <mesh position={[-5.98, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      <mesh position={[5.98, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>

      {/* Dado Rails (Brustgesims at y = 0.85) */}
      <mesh position={[0, 0.85, -4.985]}>
        <boxGeometry args={[12, 0.06, 0.03]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      <mesh position={[-5.985, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>
      <mesh position={[5.985, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.62} />
      </mesh>

      {/* Upper Crown Cornice (Kranzgesims at y = 4.52..4.80) */}
      <mesh position={[0, 4.66, -4.92]}>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.58} />
      </mesh>
      <mesh position={[0, 4.66, 4.92]}>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.58} />
      </mesh>
      <mesh position={[-5.92, 4.66, 0]}>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.58} />
      </mesh>
      <mesh position={[5.92, 4.66, 0]}>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.58} />
      </mesh>

      {/* Pilasters */}
      {[-5.5, -1.45, 1.45, 5.5].map((px) => (
        <Pilaster key={`n-${px}`} position={[px, 0, -5.0]} rotationY={0} />
      ))}
      {[-5.5, -1.45, 1.45, 5.5].map((px) => (
        <Pilaster key={`s-${px}`} position={[px, 0, 5.0]} rotationY={Math.PI} />
      ))}
      {[-4.6, -1.05, 0.65, 4.6].map((pz) => (
        <Pilaster key={`w-${pz}`} position={[-6.0, 0, pz]} rotationY={Math.PI / 2} />
      ))}
      {[-4.6, -1.45, 1.45, 4.6].map((pz) => (
        <Pilaster key={`e-${pz}`} position={[6.0, 0, pz]} rotationY={-Math.PI / 2} />
      ))}

      {/* Wall Moldings (Dicke 0.018m -> frames at 0.05m sit cleanly in front) */}
      <WallPanelMolding position={[-3.1, 2.35, -5.0]} width={2.7} height={2.45} />
      <WallPanelMolding position={[0, 2.35, -5.0]} width={2.3} height={2.45} />
      <WallPanelMolding position={[3.1, 2.35, -5.0]} width={2.7} height={2.45} />

      <WallPanelMolding position={[-6.0, 2.35, -2.55]} rotationY={Math.PI / 2} width={2.4} height={2.45} />
      <WallPanelMolding position={[-6.0, 2.35, 2.25]} rotationY={Math.PI / 2} width={2.6} height={2.45} />

      <WallPanelMolding position={[6.0, 2.35, -2.9]} rotationY={-Math.PI / 2} width={2.2} height={2.45} />
      <WallPanelMolding position={[6.0, 2.35, 0.0]} rotationY={-Math.PI / 2} width={2.2} height={2.45} />
      <WallPanelMolding position={[6.0, 2.35, 2.9]} rotationY={-Math.PI / 2} width={2.2} height={2.45} />

      {/* South Wall Symmetrical Double Door & Fanlight (z = +5.0) */}
      <group position={[0, 0, 5.0]} rotation={[0, Math.PI, 0]}>
        {/* Door Frame */}
        <mesh position={[0, 1.38, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[2.16, 2.76, 0.08]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.6} />
        </mesh>
        {/* Left & Right Door Leaves */}
        {[-0.47, 0.47].map((dx) => (
          <group key={dx} position={[dx, 1.28, 0.06]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.9, 2.52, 0.05]} />
              <meshStandardMaterial color="#DFD8C8" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.5, 0.03]}>
              <boxGeometry args={[0.62, 0.9, 0.015]} />
              <meshStandardMaterial color="#EDE7DC" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.58, 0.03]}>
              <boxGeometry args={[0.62, 0.85, 0.015]} />
              <meshStandardMaterial color="#EDE7DC" roughness={0.6} />
            </mesh>
            {/* Brass Handle */}
            <mesh position={[dx < 0 ? 0.34 : -0.34, -0.08, 0.055]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Overdoor Pediment & Transom */}
        <mesh position={[0, 3.05, 0.04]}>
          <boxGeometry args={[2.16, 0.56, 0.08]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.6} />
        </mesh>
        <mesh position={[0, 3.05, 0.06]}>
          <boxGeometry args={[1.82, 0.4, 0.05]} />
          <meshStandardMaterial color="#B7C7D2" roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 3.44, 0.08]} castShadow>
          <boxGeometry args={[2.35, 0.14, 0.16]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.55} />
        </mesh>
      </group>

      {/* Ceiling Base Slab (y = 4.8) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.82, 0]} receiveShadow>
        <planeGeometry args={[12.2, 10.2]} />
        <meshStandardMaterial color={CEILING_COLOR} roughness={0.8} />
      </mesh>

      {/* Coffered Ceiling Beams (3x3 grid) */}
      {[-5.6, -1.8, 1.8, 5.6].map((bx) => (
        <mesh key={`beam-x-${bx}`} position={[bx, 4.72, 0]}>
          <boxGeometry args={[0.38, 0.18, 10]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.68} />
        </mesh>
      ))}
      {[-4.6, -1.5, 1.5, 4.6].map((bz) => (
        <mesh key={`beam-z-${bz}`} position={[0, 4.72, bz]}>
          <boxGeometry args={[12, 0.18, 0.36]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.68} />
        </mesh>
      ))}

      {/* 9 Coffer Frames & Gilded Rosettes */}
      {cofferCentersX.map((cx) =>
        cofferCentersZ.map((cz) => (
          <group key={`coffer-${cx}-${cz}`} position={[cx, 4.79, cz]}>
            {/* Outer gold trim rectangle */}
            <mesh position={[0, -0.02, -1.18]}>
              <boxGeometry args={[2.8, 0.04, 0.05]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.02, 1.18]}>
              <boxGeometry args={[2.8, 0.04, 0.05]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[-1.38, -0.02, 0]}>
              <boxGeometry args={[0.05, 0.04, 2.36]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[1.38, -0.02, 0]}>
              <boxGeometry args={[0.05, 0.04, 2.36]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.32} />
            </mesh>
            {/* Central Gilded Rosette */}
            <mesh position={[0, -0.03, 0]}>
              <cylinderGeometry args={[0.24, 0.28, 0.05, 16]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.09, 0.14, 0.05, 12]} />
              <meshStandardMaterial color="#DEC07E" metalness={0.8} roughness={0.24} />
            </mesh>
          </group>
        ))
      )}

      {/* Clickable Ceiling Plaque ("Didaktische Rekonstruktion") mounted directly on the z = -1.5 beam */}
      <group position={[0, 4.54, -1.65]}>
        {/* Brass mounting brackets attached to beam */}
        <mesh position={[-0.45, 0.14, 0.06]}>
          <boxGeometry args={[0.04, 0.18, 0.04]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.45, 0.14, 0.06]}>
          <boxGeometry args={[0.04, 0.18, 0.04]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.8} roughness={0.25} />
        </mesh>
        <group
          rotation={[0.38, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectCeiling();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh>
            <boxGeometry args={[1.36, 0.52, 0.04]} />
            <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[1.28, 0.45]} />
            <meshStandardMaterial map={plaqueTexture} roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Subtle Interactive Hint on South Wall plaque */}
      <group
        position={[1.7, 1.65, 4.94]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectWallText();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <boxGeometry args={[0.85, 0.42, 0.03]} />
          <meshStandardMaterial color={highContrast ? '#111317' : '#F7F4EE'} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <boxGeometry args={[0.89, 0.46, 0.02]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
