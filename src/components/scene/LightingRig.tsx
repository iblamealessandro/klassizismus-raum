import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ContactShadows, Environment, useProgress } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { GraphicsQuality, LightingMode } from '../../types/museum';
import {
  mergeOwnedGeometries,
  transformGeometry,
} from '../../utils/mergeStaticMeshes';
import { NormalizedGltfModel } from './NormalizedGltfModel';

RectAreaLightUniformsLib.init();

interface LightingRigProps {
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
}

const envTextureCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

const StaticContactShadows = memo(function StaticContactShadows() {
  return (
    <ContactShadows
      position={[0, 0.006, 0]}
      opacity={0.44}
      scale={14}
      blur={1.7}
      far={2.4}
      resolution={256}
      frames={1}
      smooth={false}
      color="#18120c"
    />
  );
});

function HdriEnvironment({
  environmentIntensity,
}: {
  environmentIntensity: number;
}) {
  const { gl, invalidate } = useThree();
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(
    () => envTextureCache.get(gl) ?? null
  );

  useEffect(() => {
    const cached = envTextureCache.get(gl);
    if (cached) {
      setEnvMap(cached);
      return;
    }

    let cancelled = false;
    const loader = new RGBELoader();
    loader.load('/assets/hdri/museum.hdr', (hdrTex) => {
      if (cancelled) {
        hdrTex.dispose();
        return;
      }
      const pmrem = new THREE.PMREMGenerator(gl);
      pmrem.compileEquirectangularShader();
      const rt = pmrem.fromEquirectangular(hdrTex);
      hdrTex.dispose();
      pmrem.dispose();

      envTextureCache.set(gl, rt.texture);
      setEnvMap(rt.texture);
      invalidate();
    });

    return () => {
      cancelled = true;
    };
  }, [gl, invalidate]);

  if (!envMap) return null;

  return (
    <Environment
      map={envMap}
      resolution={256}
      environmentIntensity={environmentIntensity}
    />
  );
}

function ChandelierFallback() {
  return (
    <group position={[0, 4.62, 0]}>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.9, 24]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.03, 14, 32]} />
        <meshStandardMaterial color="#C4A05A" metalness={0.82} roughness={0.26} />
      </mesh>
    </group>
  );
}

function ChandelierFixture({
  lightingMode,
  graphicsQuality,
}: {
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
}) {
  const isEvening = lightingMode === 'candlelight';
  const isHigh = graphicsQuality === 'high';

  const canopyGeo = useMemo(() => {
    return mergeOwnedGeometries([
      transformGeometry(new THREE.CylinderGeometry(0.11, 0.16, 0.05, 32), [0, 4.78, 0], [0, 0, 0], '#C4A05A'),
      transformGeometry(new THREE.TorusGeometry(0.15, 0.015, 14, 32), [0, 4.75, 0], [Math.PI / 2, 0, 0], '#D4B16A'),
      transformGeometry(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 24), [0, 4.7, 0], [0, 0, 0], '#C4A05A'),
    ]);
  }, []);

  useEffect(() => {
    return () => {
      canopyGeo.dispose();
    };
  }, [canopyGeo]);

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
      <mesh geometry={canopyGeo}>
        <meshStandardMaterial vertexColors metalness={0.85} roughness={0.25} />
      </mesh>

      <NormalizedGltfModel
        url="/assets/models/Chandelier_03/Chandelier_03_1k.gltf"
        position={[0, 4.62, 0]}
        verticalAnchor="top"
        targetMaxPlanarSpan={1.35}
        graphicsQuality={graphicsQuality}
        disableMeshRaycast
        materialTweaks={handleChandelierTweaks}
        fallback={<ChandelierFallback />}
      />

      <pointLight
        position={[0, 3.35, 0]}
        color={isEvening ? '#FFCA80' : '#FFF3DE'}
        intensity={isEvening ? 24 : isHigh ? 0.35 : 3.4}
        distance={isHigh ? 15 : 16}
        decay={isHigh ? 1.4 : 1.25}
        castShadow={false}
      />
    </group>
  );
}

export function LightingRig({
  lightingMode,
  graphicsQuality,
}: LightingRigProps) {
  const { invalidate } = useThree();
  const { active } = useProgress();
  const [contactBakeKey, setContactBakeKey] = useState(0);
  const hasBakedAfterLoadRef = useRef(false);

  const isEvening = lightingMode === 'candlelight';
  const isHigh = graphicsQuality === 'high';

  useEffect(() => {
    if (!active && !hasBakedAfterLoadRef.current) {
      hasBakedAfterLoadRef.current = true;
      setContactBakeKey(1);
      invalidate();
    }
  }, [active, invalidate]);

  const bounceTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 4.8, -1.0);
    obj.updateMatrixWorld();
    return obj;
  }, []);

  return (
    <group>
      <HdriEnvironment
        environmentIntensity={
          isHigh ? (isEvening ? 0.22 : 0.2) : isEvening ? 0.25 : 0.34
        }
      />

      <hemisphereLight
        args={[
          isHigh
            ? '#FFFDF8'
            : isEvening
              ? '#FFE2B8'
              : '#FFFBF2',
          isHigh
            ? '#5E5344'
            : isEvening
              ? '#4E3F30'
              : '#7A6E5D',
          isHigh ? (isEvening ? 0.18 : 0.14) : isEvening ? 0.38 : 0.62,
        ]}
      />

      {isHigh && (
        <>
          <ambientLight
            intensity={isEvening ? 0.16 : 0.11}
            color={isEvening ? '#FFE0B5' : '#FFFBF2'}
          />

          <primitive object={bounceTarget} />
          <directionalLight
            position={[0, -4, 2]}
            target={bounceTarget}
            color="#F5E7CF"
            intensity={isEvening ? 0.08 : 0.3}
            castShadow={false}
          />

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
        </>
      )}

      <StaticContactShadows key={contactBakeKey} />

      <ChandelierFixture
        lightingMode={lightingMode}
        graphicsQuality={graphicsQuality}
      />
    </group>
  );
}
