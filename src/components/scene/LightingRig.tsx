import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightingMode } from '../../types/museum';

interface LightingRigProps {
  lightingMode: LightingMode;
}

function Chandelier({ lightingMode }: { lightingMode: LightingMode }) {
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pointLightRef = useRef<THREE.PointLight>(null);

  const arms = useMemo(() => {
    const count = 8;
    return Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      return {
        angle,
        x: Math.cos(angle) * 0.52,
        z: Math.sin(angle) * 0.52,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    flameRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const s = 1 + Math.sin(t * 7 + idx * 1.4) * 0.14;
      mesh.scale.set(1, s, 1);
    });
    if (pointLightRef.current) {
      const target = lightingMode === 'candlelight' ? 28 : 14;
      const flicker =
        lightingMode === 'candlelight'
          ? Math.sin(t * 6.2) * 1.8 + Math.cos(t * 10.5) * 0.9
          : Math.sin(t * 3.0) * 0.3;
      pointLightRef.current.intensity = THREE.MathUtils.lerp(
        pointLightRef.current.intensity,
        target + flicker,
        0.08
      );
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Ceiling Chain & Rod from y = 4.80 down to y = 3.65 */}
      <mesh position={[0, 4.76, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.08, 16]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.24, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 1.0, 12]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
      </mesh>
      {/* Central Baluster */}
      <mesh position={[0, 3.74, 0]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Ring Hoop */}
      <mesh position={[0, 3.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.028, 12, 36]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* 8 Candles */}
      {arms.map((arm, idx) => (
        <group key={idx} position={[arm.x, 3.76, arm.z]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.036, 0.025, 0.025, 12]} />
            <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.14, 10]} />
            <meshStandardMaterial color="#FAF6EC" roughness={0.5} />
          </mesh>
          <mesh
            ref={(el) => {
              flameRefs.current[idx] = el;
            }}
            position={[0, 0.195, 0]}
          >
            <coneGeometry args={[0.017, 0.055, 8]} />
            <meshBasicMaterial color="#FFC25C" />
          </mesh>
        </group>
      ))}

      <pointLight
        ref={pointLightRef}
        position={[0, 3.62, 0]}
        color="#FFD699"
        intensity={14}
        distance={14}
        decay={1.4}
      />
    </group>
  );
}

function FloatingGoldDust() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 135;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      // Deterministic pseudo-random distribution inside room
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.3) * 43758.5453;
      const s3 = Math.sin(i * 39.425 + 2.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr[i * 3] = (r1 - 0.5) * 10.4;
      arr[i * 3 + 1] = 0.6 + r2 * 3.6;
      arr[i * 3 + 2] = (r3 - 0.5) * 8.4;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = Math.sin(t * 0.05) * 0.06;
    pointsRef.current.position.y = Math.sin(t * 0.35) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#E6C987"
        size={0.032}
        transparent
        opacity={0.42}
        depthWrite={false}
      />
    </points>
  );
}

export function LightingRig({ lightingMode }: LightingRigProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const mainDirRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);

  const dayAmbientColor = useMemo(() => new THREE.Color('#FFFBF2'), []);
  const nightAmbientColor = useMemo(() => new THREE.Color('#FFE0B5'), []);

  useFrame(() => {
    const isCandle = lightingMode === 'candlelight';
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isCandle ? 0.45 : 0.95,
        0.06
      );
      ambientRef.current.color.lerp(isCandle ? nightAmbientColor : dayAmbientColor, 0.06);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        isCandle ? 0.48 : 0.92,
        0.06
      );
    }
    if (mainDirRef.current) {
      mainDirRef.current.intensity = THREE.MathUtils.lerp(
        mainDirRef.current.intensity,
        isCandle ? 0.55 : 1.35,
        0.06
      );
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        isCandle ? 9.0 : 12.0,
        0.06
      );
    }
  });

  return (
    <group>
      <ambientLight ref={ambientRef} intensity={0.95} color="#FFFBF2" />
      <hemisphereLight ref={hemiRef} args={['#FFFFFF', '#CFC4B0', 0.92]} />

      {/* Main Gallery Skylight Shadow Light */}
      <directionalLight
        ref={mainDirRef}
        position={[2.5, 4.4, 2.8]}
        intensity={1.35}
        color="#FFF7E8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0005}
      />

      {/* Soft Gallery Fill Lights so walls and exhibits are always crisp and bright */}
      <pointLight
        ref={fillLightRef}
        position={[0, 3.3, -2.8]}
        color="#FFF6E6"
        intensity={12}
        distance={13}
        decay={1.4}
      />
      <pointLight
        position={[-3.2, 3.4, 0]}
        color="#FFF5E4"
        intensity={lightingMode === 'candlelight' ? 7 : 10}
        distance={10}
        decay={1.5}
      />
      <pointLight
        position={[3.2, 3.4, 0]}
        color="#FFF5E4"
        intensity={lightingMode === 'candlelight' ? 7 : 10}
        distance={10}
        decay={1.5}
      />
      <pointLight
        position={[0, 3.2, 2.6]}
        color="#FFF8EC"
        intensity={lightingMode === 'candlelight' ? 6 : 9}
        distance={10}
        decay={1.5}
      />

      <Chandelier lightingMode={lightingMode} />
      <FloatingGoldDust />
    </group>
  );
}
