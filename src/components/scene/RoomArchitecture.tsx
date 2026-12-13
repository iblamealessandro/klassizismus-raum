import { useMemo, useRef, useState } from 'react';
import { Html, MeshReflectorMaterial } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMode } from '../../types/museum';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { clampToValidWalkPoint } from '../../utils/walkBounds';

interface RoomArchitectureProps {
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onSelectCeiling: () => void;
  onWalkToFloorPoint: (point: [number, number, number]) => void;
}

const WALL_COLOR = '#495D69';
const TRIM_COLOR = '#E6DFD2';
const FLUTE_RECESS_COLOR = '#CBC1B0';
const CEILING_COLOR = '#EAE3D6';
const GOLD_COLOR = '#C4A05A';

interface TrimMatProps {
  roughMap: THREE.Texture;
  norMap: THREE.Texture;
}

function Pilaster({
  position,
  rotationY = 0,
  trimTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  trimTex: TrimMatProps;
}) {
  const fluteRibXs = [-0.12, -0.06, 0.0, 0.06, 0.12];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stepped Base Plinth */}
      <mesh position={[0, 0.18, 0.055]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.36, 0.11]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 0.42, 0.048]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 0.12, 0.095]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughness={0.82}
        />
      </mesh>

      {/* Recessed Flute Core */}
      <mesh position={[0, 2.4, 0.036]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 3.84, 0.072]} />
        <meshStandardMaterial
          color={FLUTE_RECESS_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.88}
        />
      </mesh>

      {/* Raised 3D Sculptural Fluted Ribs (Kannelierung) */}
      {fluteRibXs.map((fx) => (
        <mesh key={fx} position={[fx, 2.4, 0.078]} castShadow receiveShadow>
          <boxGeometry args={[0.028, 3.66, 0.022]} />
          <meshStandardMaterial
            color={TRIM_COLOR}
            roughnessMap={trimTex.roughMap}
            normalMap={trimTex.norMap}
            normalScale={new THREE.Vector2(0.14, 0.14)}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* Astragal Collar & Stepped Capital */}
      <mesh position={[0, 4.28, 0.052]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.055, 0.104]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 4.35, 0.075]}>
        <boxGeometry args={[0.35, 0.036, 0.08]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 4.43, 0.058]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.14, 0.116]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughness={0.82}
        />
      </mesh>
    </group>
  );
}

function WallPanelMolding({
  position,
  rotationY = 0,
  width,
  height,
  trimTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  trimTex: TrimMatProps;
}) {
  const barThickness = 0.048;
  const barDepth = 0.024;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, barDepth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, -height / 2, barDepth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[-width / 2, 0, barDepth / 2]} castShadow receiveShadow>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[width / 2, 0, barDepth / 2]} castShadow receiveShadow>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      {/* Inner gilded boiserie fillet */}
      <mesh position={[0, height / 2 - 0.055, barDepth * 0.45]}>
        <boxGeometry args={[width - 0.1, 0.014, 0.012]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.68} roughness={0.34} />
      </mesh>
      <mesh position={[0, -height / 2 + 0.055, barDepth * 0.45]}>
        <boxGeometry args={[width - 0.1, 0.014, 0.012]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.68} roughness={0.34} />
      </mesh>
    </group>
  );
}

function SouthCasementWindow({
  x,
  marbleDiff,
  marbleNor,
  marbleRough,
  trimTex,
}: {
  x: number;
  marbleDiff: THREE.Texture;
  marbleNor: THREE.Texture;
  marbleRough: THREE.Texture;
  trimTex: TrimMatProps;
}) {
  const transomYs = [1.72, 2.52, 3.32];
  return (
    <group position={[x, 0, 5.11]}>
      {/* Carrara Marble Sill inside opening */}
      <mesh position={[0, 0.91, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[1.94, 0.05, 0.34]} />
        <meshStandardMaterial
          color="#EFEAE0"
          map={marbleDiff}
          normalMap={marbleNor}
          roughnessMap={marbleRough}
          roughness={0.38}
        />
      </mesh>

      {/* Interior & Exterior Reveal Linings (Laibung) */}
      <mesh position={[-0.89, 2.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 3.2, 0.24]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0.89, 2.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 3.2, 0.24]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.11, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.04, 0.24]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Interior Architrave Casing on Room Side */}
      <mesh position={[-0.95, 2.52, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 3.34, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0.95, 2.52, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 3.34, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.18, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[2.04, 0.12, 0.06]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Casement Frame & Muntins (Sprossen) casting crisp shadows & Godrays */}
      <mesh position={[0, 2.52, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.052, 3.16, 0.06]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
      </mesh>
      {transomYs.map((ty) => (
        <mesh key={ty} position={[0, ty, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.042, 0.052]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

export function RoomArchitecture({
  lightingMode,
  showMarkers,
  hideLabels,
  highContrast,
  onSelectCeiling,
  onWalkToFloorPoint,
}: RoomArchitectureProps) {
  const parquet = usePbrTextureSet('herringbone_parquet', 5, 4);
  const marble = useMonolithicMarblePbr();
  const wallPlaster = usePbrTextureSet('plastered_wall_02', 6, 3);
  const trimPlaster = usePbrTextureSet('plastered_wall_02', 2, 2);
  const southPlaqueTex = useMemo(() => getProceduralCanvasTexture('south-plaque'), []);

  const [floorCursor, setFloorCursor] = useState<[number, number, number] | null>(null);
  const [plaqueHovered, setPlaqueHovered] = useState(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const trimTex: TrimMatProps = useMemo(
    () => ({
      roughMap: trimPlaster.rough,
      norMap: trimPlaster.nor,
    }),
    [trimPlaster.nor, trimPlaster.rough]
  );

  const isEvening = lightingMode === 'candlelight';
  const cofferCentersX = [-3.6, 0, 3.6];
  const cofferCentersZ = [-3.0, 0, 3.0];

  const handleFloorPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleFloorPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0 || !pointerDownPosRef.current) return;
    const dx = e.clientX - pointerDownPosRef.current.x;
    const dy = e.clientY - pointerDownPosRef.current.y;
    pointerDownPosRef.current = null;
    if (Math.hypot(dx, dy) < 6) {
      e.stopPropagation();
      const [cx, cz] = clampToValidWalkPoint(e.point.x, e.point.z);
      onWalkToFloorPoint([cx, 1.65, cz]);
    }
  };

  const dentilXs = useMemo(
    () => Array.from({ length: 46 }, (_, i) => -5.6 + i * 0.25),
    []
  );
  const dentilZs = useMemo(
    () => Array.from({ length: 38 }, (_, i) => -4.6 + i * 0.25),
    []
  );

  return (
    <group>
      {/* Satin-Matte Oiled Museum Herringbone Parquet Floor (y = 0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerMove={(e) => {
          const [cx, cz] = clampToValidWalkPoint(e.point.x, e.point.z);
          setFloorCursor([cx, 0.012, cz]);
        }}
        onPointerOut={() => setFloorCursor(null)}
        onPointerDown={handleFloorPointerDown}
        onPointerUp={handleFloorPointerUp}
      >
        <planeGeometry args={[12, 10]} />
        <MeshReflectorMaterial
          map={parquet.diff}
          normalMap={parquet.nor}
          normalScale={new THREE.Vector2(0.5, 0.5)}
          roughnessMap={parquet.rough}
          resolution={512}
          blur={[512, 256]}
          mixBlur={1.0}
          mixStrength={0.14}
          mirror={0.07}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle Golden Floor Walk Target Ring (only inside valid walk bounds) */}
      {floorCursor && (
        <mesh position={floorCursor} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.19, 28]} />
          <meshBasicMaterial color="#D6B268" transparent opacity={0.75} depthWrite={false} />
        </mesh>
      )}

      {/* Main Walls with Sage Blue Plaster PBR Normal [0.35, 0.35] & Roughness 0.90 */}
      {/* North Wall (Wall 2, z = -5.0) */}
      <mesh position={[0, 2.4, -5.11]} castShadow receiveShadow>
        <boxGeometry args={[12.44, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* West Wall (Wall 1, x = -6.0) */}
      <mesh position={[-6.11, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 4.8, 10.44]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* East Wall (Wall 3, x = +6.0) */}
      <mesh position={[6.11, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 4.8, 10.44]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* South Wall (z = +5.11) with TWO REAL GEOMETRIC WINDOW CUTOUTS */}
      {/* 1. West pier (x: -6.22..-4.35) */}
      <mesh position={[-5.285, 2.4, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.87, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      {/* 2. Center pier (x: -2.55..+2.55) */}
      <mesh position={[0, 2.4, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[5.1, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      {/* 3. East pier (x: +4.35..+6.22) */}
      <mesh position={[5.285, 2.4, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.87, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      {/* 4 & 5. Left window sill & lintel walls */}
      <mesh position={[-3.45, 0.46, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.92, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[-3.45, 4.46, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.68, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      {/* 6 & 7. Right window sill & lintel walls */}
      <mesh position={[3.45, 0.46, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.92, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[3.45, 4.46, 5.11]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.68, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* Two South Casement Windows */}
      <SouthCasementWindow
        x={-3.45}
        marbleDiff={marble.diff}
        marbleNor={marble.nor}
        marbleRough={marble.rough}
        trimTex={trimTex}
      />
      <SouthCasementWindow
        x={3.45}
        marbleDiff={marble.diff}
        marbleNor={marble.nor}
        marbleRough={marble.rough}
        trimTex={trimTex}
      />

      {/* Luminous Daylight/Night Backdrop outside South Windows (never casts shadow!) */}
      <mesh position={[0, 2.5, 7.8]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[22, 12]} />
        <meshBasicMaterial color={isEvening ? '#121A2B' : '#EFE6D4'} />
      </mesh>

      {/* Baseboards (y = 0..0.28) */}
      <mesh position={[0, 0.14, -4.98]} receiveShadow>
        <boxGeometry args={[12, 0.28, 0.04]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[-3.54, 0.14, 4.98]} receiveShadow>
        <boxGeometry args={[4.92, 0.28, 0.04]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[3.54, 0.14, 4.98]} receiveShadow>
        <boxGeometry args={[4.92, 0.28, 0.04]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[-5.98, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[5.98, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>

      {/* Dado Rails (Brustgesims at y = 0.85) */}
      <mesh position={[0, 0.85, -4.985]}>
        <boxGeometry args={[12, 0.06, 0.03]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-5.985, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[5.985, 0.85, 0]}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Multi-Stepped Upper Crown Cornice & Dentil Frieze (y = 4.46..4.80) */}
      <mesh position={[0, 4.66, -4.92]} castShadow receiveShadow>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.66, 4.92]} castShadow receiveShadow>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-5.92, 4.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[5.92, 4.66, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      {/* 3D Dentil Frieze (Zahnfries) */}
      {dentilXs.map((dx) => (
        <group key={`dentil-x-${dx}`}>
          <mesh position={[dx, 4.5, -4.91]}>
            <boxGeometry args={[0.11, 0.06, 0.06]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
          <mesh position={[dx, 4.5, 4.91]}>
            <boxGeometry args={[0.11, 0.06, 0.06]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
        </group>
      ))}
      {dentilZs.map((dz) => (
        <group key={`dentil-z-${dz}`}>
          <mesh position={[-5.91, 4.5, dz]}>
            <boxGeometry args={[0.06, 0.06, 0.11]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
          <mesh position={[5.91, 4.5, dz]}>
            <boxGeometry args={[0.06, 0.06, 0.11]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Pilasters */}
      {[-5.5, -1.45, 1.45, 5.5].map((px) => (
        <Pilaster key={`n-${px}`} position={[px, 0, -5.0]} rotationY={0} trimTex={trimTex} />
      ))}
      {[-5.5, -1.45, 1.45, 5.5].map((px) => (
        <Pilaster key={`s-${px}`} position={[px, 0, 5.0]} rotationY={Math.PI} trimTex={trimTex} />
      ))}
      {[-4.6, -0.85, 0.85, 4.6].map((pz) => (
        <Pilaster key={`w-${pz}`} position={[-6.0, 0, pz]} rotationY={Math.PI / 2} trimTex={trimTex} />
      ))}
      {[-4.6, -1.45, 1.45, 4.6].map((pz) => (
        <Pilaster key={`e-${pz}`} position={[6.0, 0, pz]} rotationY={-Math.PI / 2} trimTex={trimTex} />
      ))}

      {/* Wall Moldings (Boiserie) */}
      <WallPanelMolding position={[-3.15, 2.35, -5.0]} width={2.75} height={2.45} trimTex={trimTex} />
      <WallPanelMolding position={[0, 2.35, -5.0]} width={2.3} height={2.45} trimTex={trimTex} />
      <WallPanelMolding position={[3.15, 2.35, -5.0]} width={2.75} height={2.45} trimTex={trimTex} />

      <WallPanelMolding position={[-6.0, 2.35, -2.65]} rotationY={Math.PI / 2} width={2.55} height={2.45} trimTex={trimTex} />
      <WallPanelMolding position={[-6.0, 2.35, 2.65]} rotationY={Math.PI / 2} width={2.55} height={2.45} trimTex={trimTex} />

      <WallPanelMolding position={[6.0, 2.35, -2.9]} rotationY={-Math.PI / 2} width={2.2} height={2.45} trimTex={trimTex} />
      <WallPanelMolding position={[6.0, 2.35, 0.0]} rotationY={-Math.PI / 2} width={2.2} height={2.45} trimTex={trimTex} />
      <WallPanelMolding position={[6.0, 2.35, 2.9]} rotationY={-Math.PI / 2} width={2.2} height={2.45} trimTex={trimTex} />

      {/* South Wall Symmetrical Double Door & Fanlight (z = +5.0) */}
      <group position={[0, 0, 5.0]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.38, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[2.16, 2.76, 0.08]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
        </mesh>
        {[-0.47, 0.47].map((dx) => (
          <group key={dx} position={[dx, 1.28, 0.06]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.9, 2.52, 0.05]} />
              <meshStandardMaterial color="#D8D0C0" roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.5, 0.03]}>
              <boxGeometry args={[0.62, 0.9, 0.015]} />
              <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.58, 0.03]}>
              <boxGeometry args={[0.62, 0.85, 0.015]} />
              <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
            </mesh>
            <mesh position={[dx < 0 ? 0.34 : -0.34, -0.08, 0.055]}>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.82} roughness={0.24} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.05, 0.04]}>
          <boxGeometry args={[2.16, 0.56, 0.08]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.05, 0.06]}>
          <boxGeometry args={[1.82, 0.4, 0.05]} />
          <meshStandardMaterial color="#9BB1C0" roughness={0.24} metalness={0.12} />
        </mesh>
        <mesh position={[0, 3.44, 0.08]} castShadow>
          <boxGeometry args={[2.35, 0.14, 0.16]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
        </mesh>
      </group>

      {/* Discreet Brass & Alabaster Plaque centered cleanly in the open sage-blue bay (x = 2.04 between pilaster at 1.65 & window casing at 2.43) */}
      <group
        position={[2.04, 1.58, 4.97]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCeiling();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setPlaqueHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setPlaqueHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.24, 0.022]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.51, 0.2]} />
          <meshStandardMaterial map={southPlaqueTex} roughness={0.48} />
        </mesh>
        {plaqueHovered && showMarkers && !hideLabels && (
          <Html position={[0, -0.2, 0.03]} center zIndexRange={[15, 0]}>
            <div
              className={`pointer-events-none whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold shadow-lg ${
                highContrast
                  ? 'border-black bg-white text-black'
                  : 'border-[#B8965A]/70 bg-[#181B20]/92 text-[#F7F4EE]'
              }`}
            >
              Didaktische Rekonstruktion (Station 9)
            </div>
          </Html>
        )}
      </group>

      {/* Deep 0.25m Coffered Ceiling (y = 4.55..4.80) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.82, 0]} castShadow receiveShadow>
        <planeGeometry args={[12.4, 10.4]} />
        <meshStandardMaterial
          color={CEILING_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.86}
        />
      </mesh>

      {/* Main Coffer Beams (0.25 m depth: y = 4.55..4.80) */}
      {[-5.6, -1.8, 1.8, 5.6].map((bx) => (
        <mesh key={`beam-x-${bx}`} position={[bx, 4.675, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.25, 10]} />
          <meshStandardMaterial
            color={TRIM_COLOR}
            roughnessMap={trimTex.roughMap}
            roughness={0.82}
          />
        </mesh>
      ))}
      {[-4.6, -1.5, 1.5, 4.6].map((bz) => (
        <mesh key={`beam-z-${bz}`} position={[0, 4.675, bz]} castShadow receiveShadow>
          <boxGeometry args={[12, 0.25, 0.4]} />
          <meshStandardMaterial
            color={TRIM_COLOR}
            roughnessMap={trimTex.roughMap}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* 9 Stepped Coffers & Gilded Rosettes */}
      {cofferCentersX.map((cx) =>
        cofferCentersZ.map((cz) => (
          <group key={`coffer-${cx}-${cz}`} position={[cx, 4.79, cz]}>
            {/* Stepped inner coffer collar */}
            <mesh position={[0, -0.04, -1.24]} receiveShadow>
              <boxGeometry args={[3.04, 0.08, 0.1]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.04, 1.24]} receiveShadow>
              <boxGeometry args={[3.04, 0.08, 0.1]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[-1.47, -0.04, 0]} receiveShadow>
              <boxGeometry args={[0.1, 0.08, 2.58]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[1.47, -0.04, 0]} receiveShadow>
              <boxGeometry args={[0.1, 0.08, 2.58]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>

            {/* Inner gold trim */}
            <mesh position={[0, -0.02, -1.14]}>
              <boxGeometry args={[2.76, 0.04, 0.045]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.02, 1.14]}>
              <boxGeometry args={[2.76, 0.04, 0.045]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[-1.36, -0.02, 0]}>
              <boxGeometry args={[0.045, 0.04, 2.32]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[1.36, -0.02, 0]}>
              <boxGeometry args={[0.045, 0.04, 2.32]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.78} roughness={0.28} />
            </mesh>

            {/* Sculpted Multi-Tiered Gilded Rosette (omit center rosette directly above Chandelier_03 canopy) */}
            {!(cx === 0 && cz === 0) && (
              <>
                <mesh position={[0, -0.025, 0]} castShadow>
                  <cylinderGeometry args={[0.28, 0.32, 0.045, 20]} />
                  <meshStandardMaterial color={GOLD_COLOR} metalness={0.78} roughness={0.26} />
                </mesh>
                <mesh position={[0, -0.055, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.2, 0.045, 16]} />
                  <meshStandardMaterial color="#DEC07E" metalness={0.82} roughness={0.22} />
                </mesh>
                <mesh position={[0, -0.08, 0]}>
                  <sphereGeometry args={[0.055, 14, 14]} />
                  <meshStandardMaterial color="#E6C987" metalness={0.85} roughness={0.2} />
                </mesh>
              </>
            )}
          </group>
        ))
      )}
    </group>
  );
}
