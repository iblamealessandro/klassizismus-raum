import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMode } from '../../types/museum';
import { useMonolithicMarblePbr, usePbrTextureSet } from '../../utils/pbrTextures';
import { getProceduralCanvasTexture } from '../../utils/proceduralTextures';
import { clampToValidWalkPoint, isValidWalkPoint } from '../../utils/walkBounds';

interface RoomArchitectureProps {
  lightingMode: LightingMode;
  showMarkers: boolean;
  hideLabels: boolean;
  highContrast: boolean;
  onFocusPoint: (
    cameraPos: [number, number, number],
    lookTarget: [number, number, number],
    fov?: number
  ) => void;
  onWalkToFloorPoint: (
    point: [number, number, number],
    lookTarget?: [number, number, number] | null
  ) => void;
  onSelectSouthPlaque: () => void;
}

const WALL_COLOR = '#495D69';
const TRIM_COLOR = '#E6DFD2';
const FLUTE_RECESS_COLOR = '#CBC1B0';
const CEILING_COLOR = '#EAE3D6';
const GOLD_COLOR = '#C4A05A';

const PARQUET_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);
const TRIM_NORMAL_SCALE = new THREE.Vector2(0.2, 0.2);
const DOOR_NORMAL_SCALE = new THREE.Vector2(0.24, 0.24);

const noRaycast = () => null;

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
      <mesh position={[0, 0.18, 0.055]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.4, 0.36, 0.11]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 0.42, 0.048]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.35, 0.12, 0.095]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.14, 0.14)}
          roughness={0.82}
        />
      </mesh>

      <mesh position={[0, 2.4, 0.036]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.3, 3.84, 0.072]} />
        <meshStandardMaterial
          color={FLUTE_RECESS_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.88}
        />
      </mesh>

      {fluteRibXs.map((fx) => (
        <mesh key={fx} position={[fx, 2.4, 0.078]} castShadow receiveShadow raycast={noRaycast}>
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

      <mesh position={[0, 4.28, 0.052]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.34, 0.055, 0.104]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, 4.35, 0.075]} raycast={noRaycast}>
        <boxGeometry args={[0.35, 0.036, 0.08]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 4.43, 0.058]} castShadow receiveShadow raycast={noRaycast}>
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
      <mesh position={[0, height / 2, barDepth / 2]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, -height / 2, barDepth / 2]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[width, barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[-width / 2, 0, barDepth / 2]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[width / 2, 0, barDepth / 2]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[barThickness, height + barThickness, barDepth]} />
        <meshStandardMaterial
          color={TRIM_COLOR}
          roughnessMap={trimTex.roughMap}
          normalMap={trimTex.norMap}
          normalScale={new THREE.Vector2(0.12, 0.12)}
          roughness={0.82}
        />
      </mesh>
      <mesh position={[0, height / 2 - 0.055, barDepth * 0.45]} raycast={noRaycast}>
        <boxGeometry args={[width - 0.1, 0.014, 0.012]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.68} roughness={0.34} />
      </mesh>
      <mesh position={[0, -height / 2 + 0.055, barDepth * 0.45]} raycast={noRaycast}>
        <boxGeometry args={[width - 0.1, 0.014, 0.012]} />
        <meshStandardMaterial color={GOLD_COLOR} metalness={0.68} roughness={0.34} />
      </mesh>
    </group>
  );
}

function SouthCasementWindow({
  x,
  isEvening,
  marbleDiff,
  marbleNor,
  marbleRough,
  trimTex,
}: {
  x: number;
  isEvening: boolean;
  marbleDiff: THREE.Texture;
  marbleNor: THREE.Texture;
  marbleRough: THREE.Texture;
  trimTex: TrimMatProps;
}) {
  const transomYs = [1.72, 2.52, 3.32];
  return (
    <group position={[x, 0, 5.14]}>
      {/* Deep Carrara Marble Sill inside 0.42 m reveal (z = -0.24..+0.24) */}
      <mesh position={[0, 0.91, 0.0]} castShadow receiveShadow>
        <boxGeometry args={[1.98, 0.055, 0.48]} />
        <meshStandardMaterial
          color="#EFEAE0"
          map={marbleDiff}
          normalMap={marbleNor}
          roughnessMap={marbleRough}
          roughness={0.38}
        />
      </mesh>

      {/* Deep Interior Reveal Linings (Laibung: 0.42 m deep) */}
      <mesh position={[-0.89, 2.52, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.045, 3.2, 0.42]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0.89, 2.52, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.045, 3.2, 0.42]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.11, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.045, 0.42]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      {/* Recessed Reveal Panel Moldings */}
      <mesh position={[-0.865, 2.52, -0.02]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.015, 2.94, 0.24]} />
        <meshStandardMaterial color="#DCD4C4" roughnessMap={trimTex.roughMap} roughness={0.86} />
      </mesh>
      <mesh position={[0.865, 2.52, -0.02]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.015, 2.94, 0.24]} />
        <meshStandardMaterial color="#DCD4C4" roughnessMap={trimTex.roughMap} roughness={0.86} />
      </mesh>

      {/* Interior Architrave Casing on Room Side */}
      <mesh position={[-0.96, 2.52, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.11, 3.34, 0.05]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0.96, 2.52, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[0.11, 3.34, 0.05]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.19, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[2.06, 0.13, 0.07]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Exterior Casement Frame with Micro-Surface Texture */}
      <group position={[0, 0, 0.14]}>
        {/* Outer sash perimeter stiles & rails */}
        <mesh position={[-0.84, 2.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 3.16, 0.065]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} normalMap={trimTex.norMap} normalScale={TRIM_NORMAL_SCALE} roughness={0.8} />
        </mesh>
        <mesh position={[0.84, 2.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 3.16, 0.065]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} normalMap={trimTex.norMap} normalScale={TRIM_NORMAL_SCALE} roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.055, 0.065]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} normalMap={trimTex.norMap} normalScale={TRIM_NORMAL_SCALE} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.065, 0.065]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} normalMap={trimTex.norMap} normalScale={TRIM_NORMAL_SCALE} roughness={0.8} />
        </mesh>

        {/* Central Meeting Stile (Mittelpfosten) + Brass Espagnolette Rod */}
        <mesh position={[0, 2.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.062, 3.14, 0.07]} />
          <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} normalMap={trimTex.norMap} normalScale={TRIM_NORMAL_SCALE} roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.52, -0.04]} raycast={noRaycast}>
          <cylinderGeometry args={[0.008, 0.008, 3.04, 32]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.82} roughness={0.26} />
        </mesh>
        <mesh position={[0, 1.56, -0.058]} rotation={[0, 0, 0.2]} raycast={noRaycast}>
          <cylinderGeometry args={[0.009, 0.009, 0.11, 32]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.84} roughness={0.24} />
        </mesh>

        {/* Horizontal Transom Muntins (Sprossen) casting crisp shadows & Godrays */}
        {transomYs.map((ty) => (
          <mesh key={ty} position={[0, ty, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.72, 0.042, 0.056]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.8} />
          </mesh>
        ))}

        {/* Semi-Transparent Slightly Reflective Window Glass Panes (never blocks sun shadows) */}
        <mesh position={[0, 2.52, 0.01]} castShadow={false} receiveShadow={false} raycast={noRaycast}>
          <planeGeometry args={[1.64, 3.06]} />
          <meshPhysicalMaterial
            color={isEvening ? '#1B2940' : '#E6F2FA'}
            transparent
            opacity={isEvening ? 0.22 : 0.15}
            roughness={0.08}
            metalness={0.12}
            reflectivity={0.7}
            envMapIntensity={0.95}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

const OUTER_PETAL_ANGLES = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
const INNER_PETAL_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);

function CeilingRosetteMedallion({ trimTex }: { trimTex: TrimMatProps }) {
  return (
    <group>
      {/* Outer Stucco Frame Ring (64 segments) */}
      <mesh position={[0, -0.014, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow raycast={noRaycast}>
        <torusGeometry args={[0.38, 0.022, 24, 64]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      {/* Outer Satin-Gold Fillet Ring (64 segments) */}
      <mesh position={[0, -0.022, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
        <torusGeometry args={[0.33, 0.014, 24, 64]} />
        <meshStandardMaterial color="#BA954E" metalness={0.68} roughness={0.44} />
      </mesh>
      {/* Stepped Stucco Medallion Disk (64 segments) */}
      <mesh position={[0, -0.018, 0]} castShadow receiveShadow raycast={noRaycast}>
        <cylinderGeometry args={[0.31, 0.33, 0.026, 64]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      {/* 16 Sculpted Radial Acanthus Petals */}
      {OUTER_PETAL_ANGLES.map((ang) => (
        <mesh
          key={`op-${ang}`}
          position={[Math.cos(ang) * 0.225, -0.034, Math.sin(ang) * 0.225]}
          rotation={[0, -ang, 0]}
          raycast={noRaycast}
        >
          <boxGeometry args={[0.125, 0.016, 0.034]} />
          <meshStandardMaterial color="#C8A45C" metalness={0.66} roughness={0.42} />
        </mesh>
      ))}
      {/* Inner Gilded Ring (64 segments) */}
      <mesh position={[0, -0.036, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={noRaycast}>
        <torusGeometry args={[0.145, 0.013, 20, 64]} />
        <meshStandardMaterial color="#C29D54" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* 12 Inner Blossom Petals */}
      {INNER_PETAL_ANGLES.map((ang) => (
        <mesh
          key={`ip-${ang}`}
          position={[Math.cos(ang) * 0.092, -0.044, Math.sin(ang) * 0.092]}
          rotation={[0, -ang, 0]}
          raycast={noRaycast}
        >
          <boxGeometry args={[0.072, 0.014, 0.024]} />
          <meshStandardMaterial color="#D4B26C" metalness={0.68} roughness={0.42} />
        </mesh>
      ))}
      {/* Flat Turned Satin-Gold Center Button (64 segments, ZERO glowing sphere) */}
      <mesh position={[0, -0.048, 0]} raycast={noRaycast}>
        <cylinderGeometry args={[0.046, 0.054, 0.02, 64]} />
        <meshStandardMaterial color="#C8A45E" metalness={0.65} roughness={0.46} />
      </mesh>
    </group>
  );
}

export function RoomArchitecture({
  lightingMode,
  showMarkers,
  hideLabels,
  highContrast,
  onFocusPoint,
  onWalkToFloorPoint,
  onSelectSouthPlaque,
}: RoomArchitectureProps) {
  const { gl } = useThree();
  const parquet = usePbrTextureSet('herringbone_parquet', 5, 4);
  const marble = useMonolithicMarblePbr();
  const wallPlaster = usePbrTextureSet('plastered_wall_02', 6, 3);
  const trimPlaster = usePbrTextureSet('plastered_wall_02', 12, 12);
  const doorPlaster = usePbrTextureSet('plastered_wall_02', 8, 14);
  const doorWoodTex = useMemo(() => getProceduralCanvasTexture('lacquered-door-wood'), []);
  const southPlaqueTex = useMemo(() => getProceduralCanvasTexture('south-plaque'), []);
  const daylightSkyTex = useMemo(() => getProceduralCanvasTexture('daylight-sky'), []);
  const eveningSkyTex = useMemo(() => getProceduralCanvasTexture('evening-sky'), []);

  const hoverMeshRef = useRef<THREE.Mesh>(null);
  const hoverMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lastHoverMoveTimeRef = useRef(0);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const pulseMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const clickPulseRef = useRef<{ x: number; z: number; startTime: number } | null>(null);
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

  // Clear hover target ring immediately whenever pointer leaves the WebGL canvas or UI overlay intercepts
  useEffect(() => {
    const hideHoverRing = () => {
      lastHoverMoveTimeRef.current = 0;
      if (hoverMeshRef.current) {
        hoverMeshRef.current.visible = false;
      }
    };
    const onWindowPointerMove = (e: PointerEvent) => {
      if (e.target !== gl.domElement) {
        hideHoverRing();
      }
    };
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('blur', hideHoverRing);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('blur', hideHoverRing);
    };
  }, [gl.domElement]);

  useEffect(() => {
    if (hideLabels && hoverMeshRef.current) {
      lastHoverMoveTimeRef.current = 0;
      hoverMeshRef.current.visible = false;
    }
  }, [hideLabels]);

  useFrame(() => {
    const now = performance.now();

    // Transient hover ring: fades out cleanly within 260 ms after pointer stops
    const hoverMesh = hoverMeshRef.current;
    const hoverMat = hoverMatRef.current;
    if (hoverMesh && hoverMat) {
      const hoverAge = now - lastHoverMoveTimeRef.current;
      if (lastHoverMoveTimeRef.current === 0 || hoverAge > 260) {
        hoverMesh.visible = false;
      } else {
        hoverMesh.visible = true;
        hoverMat.opacity = 0.45 * (1 - hoverAge / 260);
      }
    }

    const pulse = clickPulseRef.current;
    const mesh = pulseMeshRef.current;
    const mat = pulseMatRef.current;
    if (!mesh || !mat) return;

    if (!pulse) {
      mesh.visible = false;
      return;
    }

    const elapsed = now - pulse.startTime;
    const t = elapsed / 360;
    if (t >= 1) {
      clickPulseRef.current = null;
      mesh.visible = false;
      return;
    }

    const easeOut = 1 - Math.pow(1 - t, 2);
    mesh.visible = true;
    mesh.position.set(pulse.x, 0.012, pulse.z);
    mesh.scale.setScalar(0.92 + easeOut * 0.34);
    mat.opacity = 0.65 * (1 - easeOut);
  });

  const handleFloorPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    lastHoverMoveTimeRef.current = 0;
    if (hoverMeshRef.current) {
      hoverMeshRef.current.visible = false;
    }
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleFloorPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0 || !pointerDownPosRef.current) return;
    const dx = e.clientX - pointerDownPosRef.current.x;
    const dy = e.clientY - pointerDownPosRef.current.y;
    pointerDownPosRef.current = null;
    if (Math.hypot(dx, dy) < 6) {
      e.stopPropagation();
      lastHoverMoveTimeRef.current = 0;
      if (hoverMeshRef.current) {
        hoverMeshRef.current.visible = false;
      }
      const rawX = e.point.x;
      const rawZ = e.point.z;
      const [cx, cz] = clampToValidWalkPoint(rawX, rawZ);

      let lookTarget: [number, number, number] | null = null;
      if (rawX < -4.15) {
        lookTarget = [-6.0, 1.85, cz];
      } else if (rawX > 4.15) {
        lookTarget = [6.0, 1.85, cz];
      } else if (rawZ < -3.15) {
        lookTarget = [cx, 1.95, -5.0];
      } else if (rawZ > 3.5) {
        lookTarget = [cx, 1.95, 5.0];
      }

      clickPulseRef.current = { x: cx, z: cz, startTime: performance.now() };
      onWalkToFloorPoint([cx, 1.65, cz], lookTarget);
    }
  };

  const handleWallClick = (
    e: ThreeEvent<MouseEvent>,
    wall: 'north' | 'west' | 'east' | 'south'
  ) => {
    e.stopPropagation();
    if (e.delta > 5) return;
    const hx = THREE.MathUtils.clamp(e.point.x, -4.2, 4.2);
    const hz = THREE.MathUtils.clamp(e.point.z, -3.2, 3.2);
    const hy = THREE.MathUtils.clamp(e.point.y, 1.55, 2.35);

    if (wall === 'west') {
      onFocusPoint([-3.4, 1.65, hz], [-6.0, hy, hz], 52);
    } else if (wall === 'east') {
      onFocusPoint([3.4, 1.65, hz], [6.0, hy, hz], 52);
    } else if (wall === 'north') {
      onFocusPoint([hx, 1.65, -2.5], [hx, hy, -5.0], 52);
    } else {
      onFocusPoint([hx, 1.65, 3.15], [hx, hy, 5.0], 52);
    }
  };

  const dentilXs = useMemo(
    () => Array.from({ length: 45 }, (_, i) => (i - 22) * 0.25),
    []
  );
  const dentilZs = useMemo(
    () => Array.from({ length: 37 }, (_, i) => (i - 18) * 0.25),
    []
  );

  return (
    <group>
      {/* Pure Matte Oiled Museum Herringbone Parquet Floor (y = 0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerMove={(e) => {
          if (hideLabels || e.buttons !== 0 || !isValidWalkPoint(e.point.x, e.point.z)) {
            lastHoverMoveTimeRef.current = 0;
            if (hoverMeshRef.current) hoverMeshRef.current.visible = false;
            return;
          }
          if (hoverMeshRef.current) {
            hoverMeshRef.current.position.set(e.point.x, 0.011, e.point.z);
            lastHoverMoveTimeRef.current = performance.now();
            hoverMeshRef.current.visible = true;
          }
        }}
        onPointerLeave={() => {
          lastHoverMoveTimeRef.current = 0;
          if (hoverMeshRef.current) hoverMeshRef.current.visible = false;
        }}
        onPointerDown={handleFloorPointerDown}
        onPointerUp={handleFloorPointerUp}
      >
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial
          map={parquet.diff}
          normalMap={parquet.nor}
          roughnessMap={parquet.rough}
          roughness={0.93}
          metalness={0.0}
          envMapIntensity={0.06}
          normalScale={PARQUET_NORMAL_SCALE}
        />
      </mesh>

      {/* Transient Golden Floor Hover Ring (fades away immediately after pointer stops) */}
      <mesh
        ref={hoverMeshRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={noRaycast}
      >
        <ringGeometry args={[0.13, 0.17, 64]} />
        <meshBasicMaterial
          ref={hoverMatRef}
          color="#D6B268"
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Brief 360 ms Click Signal Fade-Out Ring */}
      <mesh
        ref={pulseMeshRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={noRaycast}
      >
        <ringGeometry args={[0.13, 0.17, 64]} />
        <meshBasicMaterial
          ref={pulseMatRef}
          color="#D6B268"
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      {/* Main Walls with Sage Blue Plaster PBR (wall click moves camera comfortably WITHOUT opening ExhibitCardPanel) */}
      {/* North Wall (Wall 2, z = -5.0) */}
      <mesh
        position={[0, 2.4, -5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'north')}
      >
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
      <mesh
        position={[-6.11, 2.4, 0]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'west')}
      >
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
      <mesh
        position={[6.11, 2.4, 0]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'east')}
      >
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
      <mesh
        position={[-5.285, 2.4, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.87, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[0, 2.4, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[5.1, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[5.285, 2.4, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.87, 4.8, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[-3.45, 0.46, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.8, 0.92, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[-3.45, 4.46, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.8, 0.68, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[3.45, 0.46, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.8, 0.92, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>
      <mesh
        position={[3.45, 4.46, 5.11]}
        castShadow
        receiveShadow
        onClick={(e) => handleWallClick(e, 'south')}
      >
        <boxGeometry args={[1.8, 0.68, 0.22]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          normalMap={wallPlaster.nor}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          roughnessMap={wallPlaster.rough}
          roughness={0.9}
        />
      </mesh>

      {/* Two Realistic Deep-Set South Casement Windows */}
      <SouthCasementWindow
        x={-3.45}
        isEvening={isEvening}
        marbleDiff={marble.diff}
        marbleNor={marble.nor}
        marbleRough={marble.rough}
        trimTex={trimTex}
      />
      <SouthCasementWindow
        x={3.45}
        isEvening={isEvening}
        marbleDiff={marble.diff}
        marbleNor={marble.nor}
        marbleRough={marble.rough}
        trimTex={trimTex}
      />

      {/* Luminous Warm-White-to-Sky-Blue Daylight Gradient Backdrop outside South Windows */}
      <mesh position={[0, 2.7, 8.0]} rotation={[0, Math.PI, 0]} raycast={noRaycast}>
        <planeGeometry args={[24, 14]} />
        <meshBasicMaterial
          map={isEvening ? eveningSkyTex : daylightSkyTex}
          toneMapped={false}
        />
      </mesh>

      {/* Baseboards (y = 0..0.28) */}
      <mesh position={[0, 0.14, -4.98]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[12, 0.28, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-3.54, 0.14, 4.98]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[4.92, 0.28, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[3.54, 0.14, 4.98]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[4.92, 0.28, 0.04]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-5.98, 0.14, 0]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[5.98, 0.14, 0]} receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.04, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Dado Rails (Brustgesims at y = 0.85) */}
      <mesh position={[0, 0.85, -4.985]} raycast={noRaycast}>
        <boxGeometry args={[12, 0.06, 0.03]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-5.985, 0.85, 0]} raycast={noRaycast}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[5.985, 0.85, 0]} raycast={noRaycast}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>

      {/* Multi-Stepped Upper Crown Cornice & Dentil Frieze (y = 4.46..4.80) */}
      <mesh position={[0, 4.66, -4.92]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.66, 4.92]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[12, 0.28, 0.16]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[-5.92, 4.66, 0]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      <mesh position={[5.92, 4.66, 0]} castShadow receiveShadow raycast={noRaycast}>
        <boxGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
      </mesh>
      {/* 3D Dentil Frieze (Zahnfries) */}
      {dentilXs.map((dx) => (
        <group key={`dentil-x-${dx}`}>
          <mesh position={[dx, 4.5, -4.91]} raycast={noRaycast}>
            <boxGeometry args={[0.11, 0.06, 0.06]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
          <mesh position={[dx, 4.5, 4.91]} raycast={noRaycast}>
            <boxGeometry args={[0.11, 0.06, 0.06]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
        </group>
      ))}
      {dentilZs.map((dz) => (
        <group key={`dentil-z-${dz}`}>
          <mesh position={[-5.91, 4.5, dz]} raycast={noRaycast}>
            <boxGeometry args={[0.06, 0.06, 0.11]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
          <mesh position={[5.91, 4.5, dz]} raycast={noRaycast}>
            <boxGeometry args={[0.06, 0.06, 0.11]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Symmetrical Pilasters Framing 3 Equal Bays on Walls 1, 2, 3 + South Wall */}
      {[-5.1, -1.7, 1.7, 5.1].map((px) => (
        <Pilaster key={`n-${px}`} position={[px, 0, -5.0]} rotationY={0} trimTex={trimTex} />
      ))}
      {[-5.5, -1.45, 1.45, 5.5].map((px) => (
        <Pilaster key={`s-${px}`} position={[px, 0, 5.0]} rotationY={Math.PI} trimTex={trimTex} />
      ))}
      {[-4.8, -1.6, 1.6, 4.8].map((pz) => (
        <Pilaster key={`w-${pz}`} position={[-6.0, 0, pz]} rotationY={Math.PI / 2} trimTex={trimTex} />
      ))}
      {[-4.8, -1.6, 1.6, 4.8].map((pz) => (
        <Pilaster key={`e-${pz}`} position={[6.0, 0, pz]} rotationY={-Math.PI / 2} trimTex={trimTex} />
      ))}

      {/* Symmetrical Wall Moldings (Boiserie) Centered Around Every Exhibit Bay */}
      {/* North Wall (Wall 2): x = -3.4, 0.0, +3.4 */}
      <WallPanelMolding position={[-3.4, 2.36, -5.0]} width={2.68} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[0.0, 2.36, -5.0]} width={2.68} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[3.4, 2.36, -5.0]} width={2.68} height={2.52} trimTex={trimTex} />

      {/* West Wall (Wall 1): z = +3.2, 0.0, -3.2 */}
      <WallPanelMolding position={[-6.0, 2.36, 3.2]} rotationY={Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[-6.0, 2.36, 0.0]} rotationY={Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[-6.0, 2.36, -3.2]} rotationY={Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />

      {/* East Wall (Wall 3): z = -3.2, 0.0, +3.2 */}
      <WallPanelMolding position={[6.0, 2.36, -3.2]} rotationY={-Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[6.0, 2.36, 0.0]} rotationY={-Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />
      <WallPanelMolding position={[6.0, 2.36, 3.2]} rotationY={-Math.PI / 2} width={2.36} height={2.52} trimTex={trimTex} />

      {/* South Wall Symmetrical Double Door with True 5 cm Inward-Recessed Cassettes & Satin Wood Lacquer (z = +5.0) */}
      <group
        position={[0, 0, 5.0]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onFocusPoint([0, 1.65, 2.8], [0, 1.72, 5.0], 52);
        }}
      >
        {/* Open Architrave Frame (Left & Right Jambs, Transom Rail, Fanlight Surround, Crown Cornice) */}
        <mesh position={[-1.02, 1.37, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.74, 0.1]} />
          <meshStandardMaterial
            map={doorWoodTex}
            color="#F2ECE0"
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.5}
            envMapIntensity={0.24}
          />
        </mesh>
        <mesh position={[1.02, 1.37, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.74, 0.1]} />
          <meshStandardMaterial
            map={doorWoodTex}
            color="#F2ECE0"
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.5}
            envMapIntensity={0.24}
          />
        </mesh>
        <mesh position={[0, 2.66, 0.052]} castShadow receiveShadow>
          <boxGeometry args={[2.18, 0.14, 0.104]} />
          <meshStandardMaterial
            map={doorWoodTex}
            color="#F2ECE0"
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.5}
            envMapIntensity={0.24}
          />
        </mesh>

        {/* Two Double-Door Leaves with Deep 5.0 cm Inward-Recessed Cassettes & Profiled Wood-Lacquer Moldings */}
        {[-0.465, 0.465].map((dx) => (
          <group key={dx} position={[dx, 1.28, 0]}>
            {/* Deep Recessed Cassette Ground Panel (front face at z = 0.018, 5.0 cm behind stiles) */}
            <mesh position={[0, 0, 0.01]} receiveShadow>
              <boxGeometry args={[0.91, 2.56, 0.016]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#CFC5AF"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.56}
                envMapIntensity={0.2}
              />
            </mesh>

            {/* Raised Outer Stiles & Cross Rails (front face at z = 0.068 -> 5.0 cm proud of recessed ground) */}
            <mesh position={[-0.38, 0, 0.043]} castShadow receiveShadow>
              <boxGeometry args={[0.15, 2.56, 0.05]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#EFE8D8"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.46}
                envMapIntensity={0.26}
              />
            </mesh>
            <mesh position={[0.38, 0, 0.043]} castShadow receiveShadow>
              <boxGeometry args={[0.15, 2.56, 0.05]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#EFE8D8"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.46}
                envMapIntensity={0.26}
              />
            </mesh>
            <mesh position={[0, 1.18, 0.043]} castShadow receiveShadow>
              <boxGeometry args={[0.61, 0.2, 0.05]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#EFE8D8"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.46}
                envMapIntensity={0.26}
              />
            </mesh>
            <mesh position={[0, -0.14, 0.043]} castShadow receiveShadow>
              <boxGeometry args={[0.61, 0.22, 0.05]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#EFE8D8"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.46}
                envMapIntensity={0.26}
              />
            </mesh>
            <mesh position={[0, -1.14, 0.043]} castShadow receiveShadow>
              <boxGeometry args={[0.61, 0.28, 0.05]} />
              <meshStandardMaterial
                map={doorWoodTex}
                color="#EFE8D8"
                roughnessMap={doorPlaster.rough}
                normalMap={doorPlaster.nor}
                normalScale={DOOR_NORMAL_SCALE}
                roughness={0.46}
                envMapIntensity={0.26}
              />
            </mesh>

            {/* Upper & Lower Deep Inward-Recessed Cassettes with 2-Step Bolection Moldings & Satin-Gold Fillet */}
            {[
              { cy: 0.525, w: 0.61, h: 1.11 },
              { cy: -0.625, w: 0.61, h: 0.75 },
            ].map((panel) => {
              const step1T = 0.028;
              const step2T = 0.014;
              const innerW1 = panel.w - step1T;
              const innerH1 = panel.h - step1T;
              const innerW2 = panel.w - step1T * 2 - step2T;
              const innerH2 = panel.h - step1T * 2 - step2T;
              return (
                <group key={panel.cy} position={[0, panel.cy, 0]}>
                  {/* Outer Recessed Bolection Molding Step (front at z = 0.052, recessed 1.6 cm inside stiles) */}
                  <mesh position={[0, innerH1 / 2, 0.035]} castShadow receiveShadow>
                    <boxGeometry args={[panel.w, step1T, 0.034]} />
                    <meshStandardMaterial map={doorWoodTex} color="#E6DEC9" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
                  </mesh>
                  <mesh position={[0, -innerH1 / 2, 0.035]} castShadow receiveShadow>
                    <boxGeometry args={[panel.w, step1T, 0.034]} />
                    <meshStandardMaterial map={doorWoodTex} color="#E6DEC9" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
                  </mesh>
                  <mesh position={[-innerW1 / 2, 0, 0.035]} castShadow receiveShadow>
                    <boxGeometry args={[step1T, panel.h - step1T * 2, 0.034]} />
                    <meshStandardMaterial map={doorWoodTex} color="#E6DEC9" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
                  </mesh>
                  <mesh position={[innerW1 / 2, 0, 0.035]} castShadow receiveShadow>
                    <boxGeometry args={[step1T, panel.h - step1T * 2, 0.034]} />
                    <meshStandardMaterial map={doorWoodTex} color="#E6DEC9" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
                  </mesh>

                  {/* Inner Satin-Gilt Shadow-Line Fillet (front at z = 0.036, recessed 3.2 cm inside stiles) */}
                  <mesh position={[0, innerH2 / 2, 0.027]} castShadow receiveShadow>
                    <boxGeometry args={[panel.w - step1T * 2, step2T, 0.018]} />
                    <meshStandardMaterial color="#B89652" metalness={0.68} roughness={0.34} />
                  </mesh>
                  <mesh position={[0, -innerH2 / 2, 0.027]} castShadow receiveShadow>
                    <boxGeometry args={[panel.w - step1T * 2, step2T, 0.018]} />
                    <meshStandardMaterial color="#B89652" metalness={0.68} roughness={0.34} />
                  </mesh>
                  <mesh position={[-innerW2 / 2, 0, 0.027]} castShadow receiveShadow>
                    <boxGeometry args={[step2T, panel.h - step1T * 2 - step2T * 2, 0.018]} />
                    <meshStandardMaterial color="#B89652" metalness={0.68} roughness={0.34} />
                  </mesh>
                  <mesh position={[innerW2 / 2, 0, 0.027]} castShadow receiveShadow>
                    <boxGeometry args={[step2T, panel.h - step1T * 2 - step2T * 2, 0.018]} />
                    <meshStandardMaterial color="#B89652" metalness={0.68} roughness={0.34} />
                  </mesh>

                  {/* Raised Beveled Central Mirror Field (Spiegelfüllung at z = 0.030, 3.8 cm behind stiles with crisp shadow channel) */}
                  <mesh position={[0, 0, 0.024]} castShadow receiveShadow>
                    <boxGeometry args={[panel.w - 0.145, panel.h - 0.145, 0.012]} />
                    <meshStandardMaterial
                      map={doorWoodTex}
                      color="#E3DAC7"
                      roughnessMap={doorPlaster.rough}
                      normalMap={doorPlaster.nor}
                      normalScale={DOOR_NORMAL_SCALE}
                      roughness={0.48}
                      envMapIntensity={0.24}
                    />
                  </mesh>
                </group>
              );
            })}

            {/* Brass Escutcheon Rosette & Turned Door Knob */}
            <mesh position={[dx < 0 ? 0.36 : -0.36, -0.14, 0.072]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.036, 0.008, 64]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.82} roughness={0.24} />
            </mesh>
            <mesh position={[dx < 0 ? 0.36 : -0.36, -0.14, 0.098]}>
              <sphereGeometry args={[0.036, 64, 32]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.84} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* Central Meeting Astragal Strip */}
        <mesh position={[0, 1.28, 0.072]} castShadow>
          <boxGeometry args={[0.034, 2.56, 0.016]} />
          <meshStandardMaterial
            map={doorWoodTex}
            color="#EFE8D8"
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.46}
            envMapIntensity={0.26}
          />
        </mesh>

        {/* Upper Fanlight Frame, Recessed Glass & Muntins */}
        <mesh position={[-1.02, 3.05, 0.048]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.64, 0.096]} />
          <meshStandardMaterial map={doorWoodTex} color="#F2ECE0" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
        </mesh>
        <mesh position={[1.02, 3.05, 0.048]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.64, 0.096]} />
          <meshStandardMaterial map={doorWoodTex} color="#F2ECE0" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
        </mesh>
        <mesh position={[0, 3.05, 0.022]}>
          <boxGeometry args={[1.9, 0.56, 0.014]} />
          <meshStandardMaterial color="#9BB1C0" roughness={0.24} metalness={0.12} />
        </mesh>
        {[-0.46, 0, 0.46].map((mx) => (
          <mesh key={mx} position={[mx, 3.05, 0.045]} castShadow>
            <boxGeometry args={[0.032, 0.56, 0.036]} />
            <meshStandardMaterial map={doorWoodTex} color="#F2ECE0" roughnessMap={doorPlaster.rough} normalMap={doorPlaster.nor} normalScale={DOOR_NORMAL_SCALE} roughness={0.5} envMapIntensity={0.24} />
          </mesh>
        ))}
        <mesh position={[0, 3.44, 0.09]} castShadow>
          <boxGeometry args={[2.38, 0.14, 0.18]} />
          <meshStandardMaterial
            map={doorWoodTex}
            color="#F2ECE0"
            roughnessMap={doorPlaster.rough}
            normalMap={doorPlaster.nor}
            normalScale={DOOR_NORMAL_SCALE}
            roughness={0.5}
            envMapIntensity={0.24}
          />
        </mesh>
      </group>

      {/* Discreet High-Resolution Brass & Alabaster Plaque on South Wall (2:1 aspect matching 2048x1024) */}
      <group
        position={[2.04, 1.58, 4.97]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 5) return;
          onSelectSouthPlaque();
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          setPlaqueHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerLeave={() => {
          setPlaqueHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.29, 0.022]} />
          <meshStandardMaterial color={GOLD_COLOR} metalness={0.84} roughness={0.26} />
        </mesh>
        {[
          [-0.265, 0.13],
          [0.265, 0.13],
          [-0.265, -0.13],
          [0.265, -0.13],
        ].map(([sx, sy], idx) => (
          <mesh key={idx} position={[sx, sy, 0.013]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.006, 16]} />
            <meshStandardMaterial color="#DFBA66" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.52, 0.26]} />
          <meshStandardMaterial map={southPlaqueTex} roughness={0.42} />
        </mesh>
        {plaqueHovered && showMarkers && !hideLabels && (
          <Html
            position={[0, -0.22, 0.03]}
            center
            zIndexRange={[15, 0]}
            wrapperClass="r3f-tooltip-wrapper"
            style={{ pointerEvents: 'none' }}
          >
            <div
              style={{ pointerEvents: 'none' }}
              className={`pointer-events-none whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold shadow-lg select-none ${
                highContrast
                  ? 'border-black bg-white text-black'
                  : 'border-[#B8965A]/70 bg-[#181B20]/92 text-[#F7F4EE]'
              }`}
            >
              Didaktische Rekonstruktion (Leseposition)
            </div>
          </Html>
        )}
      </group>

      {/* Deep 0.25m Coffered Ceiling (y = 4.55..4.80) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.82, 0]} castShadow receiveShadow raycast={noRaycast}>
        <planeGeometry args={[12.4, 10.4]} />
        <meshStandardMaterial
          color={CEILING_COLOR}
          roughnessMap={trimTex.roughMap}
          roughness={0.86}
        />
      </mesh>

      {/* Main Coffer Beams (0.25 m depth: y = 4.55..4.80) */}
      {[-5.6, -1.8, 1.8, 5.6].map((bx) => (
        <mesh key={`beam-x-${bx}`} position={[bx, 4.675, 0]} castShadow receiveShadow raycast={noRaycast}>
          <boxGeometry args={[0.42, 0.25, 10]} />
          <meshStandardMaterial
            color={TRIM_COLOR}
            roughnessMap={trimTex.roughMap}
            roughness={0.82}
          />
        </mesh>
      ))}
      {[-4.6, -1.5, 1.5, 4.6].map((bz) => (
        <mesh key={`beam-z-${bz}`} position={[0, 4.675, bz]} castShadow receiveShadow raycast={noRaycast}>
          <boxGeometry args={[12, 0.25, 0.4]} />
          <meshStandardMaterial
            color={TRIM_COLOR}
            roughnessMap={trimTex.roughMap}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* 9 Stepped Coffers & 8 Smooth 64-Segment Sculpted Stucco/Gold Medallion Rosettes */}
      {cofferCentersX.map((cx) =>
        cofferCentersZ.map((cz) => (
          <group key={`coffer-${cx}-${cz}`} position={[cx, 4.79, cz]}>
            <mesh position={[0, -0.04, -1.24]} receiveShadow raycast={noRaycast}>
              <boxGeometry args={[3.04, 0.08, 0.1]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.04, 1.24]} receiveShadow raycast={noRaycast}>
              <boxGeometry args={[3.04, 0.08, 0.1]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[-1.47, -0.04, 0]} receiveShadow raycast={noRaycast}>
              <boxGeometry args={[0.1, 0.08, 2.58]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>
            <mesh position={[1.47, -0.04, 0]} receiveShadow raycast={noRaycast}>
              <boxGeometry args={[0.1, 0.08, 2.58]} />
              <meshStandardMaterial color={TRIM_COLOR} roughnessMap={trimTex.roughMap} roughness={0.82} />
            </mesh>

            {/* Inner gold trim */}
            <mesh position={[0, -0.02, -1.14]} raycast={noRaycast}>
              <boxGeometry args={[2.76, 0.04, 0.045]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.34} />
            </mesh>
            <mesh position={[0, -0.02, 1.14]} raycast={noRaycast}>
              <boxGeometry args={[2.76, 0.04, 0.045]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.34} />
            </mesh>
            <mesh position={[-1.36, -0.02, 0]} raycast={noRaycast}>
              <boxGeometry args={[0.045, 0.04, 2.32]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.34} />
            </mesh>
            <mesh position={[1.36, -0.02, 0]} raycast={noRaycast}>
              <boxGeometry args={[0.045, 0.04, 2.32]} />
              <meshStandardMaterial color={GOLD_COLOR} metalness={0.72} roughness={0.34} />
            </mesh>

            {/* Smooth 64-Segment Sculpted Medallion Rosettes (no glowing spheres/bulbs) */}
            {!(cx === 0 && cz === 0) && <CeilingRosetteMedallion trimTex={trimTex} />}
          </group>
        ))
      )}
    </group>
  );
}
