import { Suspense, useMemo, useRef } from 'react';
import { ContactShadows, Environment } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { LightingMode } from '../../types/museum';
import { NormalizedGltfModel } from './NormalizedGltfModel';

RectAreaLightUniformsLib.init();

interface LightingRigProps {
  lightingMode: LightingMode;
  sunLight: THREE.DirectionalLight;
}

function ChandelierFallback() {
  return (
    <group position={[0, 4.62, 0]}>
      <mesh position={[0, -0.45, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.9, 64]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.55, 0.03, 24, 64]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
      </mesh>
    </group>
  );
}

function ChandelierFixture({ lightingMode }: { lightingMode: LightingMode }) {
  const pointLightRef = useRef<THREE.PointLight>(null);
  const isEvening = lightingMode === 'candlelight';

  useFrame(({ clock }) => {
    if (!pointLightRef.current) return;
    const t = clock.getElapsedTime();
    const target = isEvening ? 26 : 0.35;
    const flicker = isEvening
      ? Math.sin(t * 6.2) * 1.6 + Math.cos(t * 10.5) * 0.8
      : 0;
    pointLightRef.current.intensity = THREE.MathUtils.lerp(
      pointLightRef.current.intensity,
      target + flicker,
      0.08
    );
  });

  const handleChandelierTweaks = useMemo(() => {
    return (mesh: THREE.Mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!mat) return;
      if (mat.transparent || mat.opacity < 0.98) {
        mesh.castShadow = false;
      }
      if (mat.name && mat.name.toLowerCase().includes('flame')) {
        mat.emissive = new THREE.Color('#FFBB55');
        mat.emissiveIntensity = isEvening ? 3.2 : 0.6;
      }
    };
  }, [isEvening]);

  return (
    <group>
      {/* 64-Segment Smooth Brass Ceiling Canopy (Baldachin) & Moulded Collar */}
      <mesh position={[0, 4.78, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 0.05, 64]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.015, 24, 64]} />
        <meshStandardMaterial color="#D4B16A" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh position={[0, 4.7, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.18, 64]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Poly Haven Chandelier_03 (sole ceiling light source, top anchored at y = 4.62) */}
      <NormalizedGltfModel
        url="/assets/models/Chandelier_03/Chandelier_03_1k.gltf"
        position={[0, 4.62, 0]}
        verticalAnchor="top"
        targetMaxPlanarSpan={1.35}
        materialTweaks={handleChandelierTweaks}
        fallback={<ChandelierFallback />}
      />

      {/* Warm Central Chandelier Glow (main source in evening, subtle fill in daytime) */}
      <pointLight
        ref={pointLightRef}
        position={[0, 3.35, 0]}
        color="#FFCA80"
        intensity={isEvening ? 26 : 0.35}
        distance={15}
        decay={1.4}
      />
    </group>
  );
}

export function LightingRig({ lightingMode, sunLight }: LightingRigProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ceilingBounceRef = useRef<THREE.DirectionalLight>(null);
  const isEvening = lightingMode === 'candlelight';

  const dayAmbientColor = useMemo(() => new THREE.Color('#FFFBF2'), []);
  const nightAmbientColor = useMemo(() => new THREE.Color('#FFE0B5'), []);

  // Upward-only indirect bounce target (zero contribution on downward-facing floor)
  const bounceTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 4.8, -1.0);
    obj.updateMatrixWorld();
    return obj;
  }, []);

  useFrame(() => {
    sunLight.intensity = THREE.MathUtils.lerp(
      sunLight.intensity,
      isEvening ? 0.0 : 3.0,
      0.08
    );

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isEvening ? 0.16 : 0.11,
        0.07
      );
      ambientRef.current.color.lerp(
        isEvening ? nightAmbientColor : dayAmbientColor,
        0.07
      );
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        isEvening ? 0.18 : 0.14,
        0.07
      );
    }
    if (ceilingBounceRef.current) {
      ceilingBounceRef.current.intensity = THREE.MathUtils.lerp(
        ceilingBounceRef.current.intensity,
        isEvening ? 0.08 : 0.3,
        0.07
      );
    }
  });

  return (
    <group>
      {/* HDRI IBL Environment (damped to 0.20 in daylight for dramatic sun vs. shadow contrast) */}
      <Suspense fallback={null}>
        <Environment
          files="/assets/hdri/museum.hdr"
          environmentIntensity={isEvening ? 0.22 : 0.2}
        />
      </Suspense>

      <ambientLight ref={ambientRef} intensity={0.11} color="#FFFBF2" />
      <hemisphereLight ref={hemiRef} args={['#FFFDF8', '#5E5344', 0.14]} />

      {/* Upward-only floor/sky bounce light illuminating ceiling coffers with ZERO floor specular spots */}
      <primitive object={bounceTarget} />
      <directionalLight
        ref={ceilingBounceRef}
        position={[0, -4, 2]}
        target={bounceTarget}
        color="#F5E7CF"
        intensity={0.3}
        castShadow={false}
      />

      {/* Physical RectAreaLights in the Two South Casement Windows (shining -Z into the salon) */}
      <rectAreaLight
        position={[-3.45, 2.52, 4.94]}
        rotation={[-0.12, 0, 0]}
        width={1.76}
        height={3.12}
        intensity={isEvening ? 0.18 : 2.4}
        color={isEvening ? '#253552' : '#EDF4FF'}
      />
      <rectAreaLight
        position={[3.45, 2.52, 4.94]}
        rotation={[-0.12, 0, 0]}
        width={1.76}
        height={3.12}
        intensity={isEvening ? 0.18 : 2.4}
        color={isEvening ? '#253552' : '#EDF4FF'}
      />

      {/* Contact Shadows grounding all pedestals, bench & statues */}
      <ContactShadows
        position={[0, 0.006, 0]}
        opacity={0.5}
        scale={14}
        blur={1.7}
        far={2.4}
        resolution={512}
        color="#18120c"
      />

      <ChandelierFixture lightingMode={lightingMode} />
    </group>
  );
}
