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
        <cylinderGeometry args={[0.04, 0.06, 0.9, 12]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.55, 0.03, 12, 32]} />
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
    const target = isEvening ? 26 : 3.2;
    const flicker = isEvening
      ? Math.sin(t * 6.2) * 1.6 + Math.cos(t * 10.5) * 0.8
      : Math.sin(t * 2.5) * 0.1;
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
        mat.emissiveIntensity = 3.2;
      }
    };
  }, []);

  return (
    <group>
      {/* Brass Ceiling Canopy & Suspension Chain (y = 4.62..4.80) */}
      <mesh position={[0, 4.78, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.06, 16]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 4.7, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.18, 10]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Poly Haven Chandelier_03 (top anchored cleanly at y = 4.62) */}
      <NormalizedGltfModel
        url="/assets/models/Chandelier_03/Chandelier_03_1k.gltf"
        position={[0, 4.62, 0]}
        verticalAnchor="top"
        targetMaxPlanarSpan={1.35}
        materialTweaks={handleChandelierTweaks}
        fallback={<ChandelierFallback />}
      />

      {/* Warm Central Chandelier Glow */}
      <pointLight
        ref={pointLightRef}
        position={[0, 3.35, 0]}
        color="#FFCA80"
        intensity={isEvening ? 26 : 3.2}
        distance={15}
        decay={1.4}
      />
    </group>
  );
}

export function LightingRig({ lightingMode, sunLight }: LightingRigProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const bounceLightRef = useRef<THREE.PointLight>(null);
  const isEvening = lightingMode === 'candlelight';

  const dayAmbientColor = useMemo(() => new THREE.Color('#FFFBF2'), []);
  const nightAmbientColor = useMemo(() => new THREE.Color('#FFE0B5'), []);

  useFrame(() => {
    sunLight.intensity = THREE.MathUtils.lerp(
      sunLight.intensity,
      isEvening ? 0.0 : 1.7,
      0.08
    );

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isEvening ? 0.22 : 0.24,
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
        isEvening ? 0.22 : 0.26,
        0.07
      );
    }
    if (bounceLightRef.current) {
      bounceLightRef.current.intensity = THREE.MathUtils.lerp(
        bounceLightRef.current.intensity,
        isEvening ? 5.5 : 3.2,
        0.07
      );
    }
  });

  return (
    <group>
      {/* HDRI IBL Environment (damped in daylight for crisp N8AO contrast) */}
      <Suspense fallback={null}>
        <Environment
          files="/assets/hdri/museum.hdr"
          environmentIntensity={isEvening ? 0.25 : 0.34}
        />
      </Suspense>

      <ambientLight ref={ambientRef} intensity={0.24} color="#FFFBF2" />
      <hemisphereLight ref={hemiRef} args={['#FFFDF8', '#9D8F78', 0.26]} />

      {/* Physical RectAreaLights in the Two South Casement Windows (shining -Z into the salon) */}
      <rectAreaLight
        position={[-3.45, 2.52, 4.94]}
        rotation={[-0.12, 0, 0]}
        width={1.76}
        height={3.12}
        intensity={isEvening ? 0.2 : 2.1}
        color={isEvening ? '#253552' : '#F4F7FF'}
      />
      <rectAreaLight
        position={[3.45, 2.52, 4.94]}
        rotation={[-0.12, 0, 0]}
        width={1.76}
        height={3.12}
        intensity={isEvening ? 0.2 : 2.1}
        color={isEvening ? '#253552' : '#F4F7FF'}
      />

      {/* Soft Gallery Wall-Wash & Ceiling Bounce Lights */}
      <pointLight
        ref={bounceLightRef}
        position={[0, 3.25, -2.5]}
        color="#FFF3DF"
        intensity={isEvening ? 5.5 : 3.2}
        distance={13}
        decay={1.45}
      />
      <pointLight
        position={[-3.1, 3.3, 0.0]}
        color="#FFF4E2"
        intensity={isEvening ? 4.2 : 2.4}
        distance={10}
        decay={1.5}
      />
      <pointLight
        position={[3.1, 3.3, 0.0]}
        color="#FFF4E2"
        intensity={isEvening ? 4.2 : 2.4}
        distance={10}
        decay={1.5}
      />

      {/* Contact Shadows grounding all pedestals, bench & statues */}
      <ContactShadows
        position={[0, 0.006, 0]}
        opacity={0.48}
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
