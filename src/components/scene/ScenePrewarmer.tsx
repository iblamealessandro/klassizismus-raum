import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality, LightingMode, StationId } from '../../types/museum';
import { subscribeTextureLoads } from '../../utils/pbrTextures';
import { subscribeModelMounts } from './NormalizedGltfModel';

useGLTF.setDecoderPath('/draco/');

const PRELOAD_MODEL_URLS = [
  '/assets/models/Chandelier_03/Chandelier_03_1k.gltf',
  '/assets/models/ClassicConsole_01/ClassicConsole_01_1k.gltf',
  '/assets/models/marble_bust_01/marble_bust_01_1k.gltf',
  '/assets/models/sketchfab/brandenburger-tor.glb',
  '/assets/models/sketchfab/portland-vase.glb',
  '/assets/models/sketchfab/classical-candelabrum.glb',
  '/assets/models/custom/armchair-jacob.glb',
  '/assets/models/custom/prinzessinnengruppe.glb',
];

for (const url of PRELOAD_MODEL_URLS) {
  useGLTF.preload(url, '/draco/');
}

function prewarmScene(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera
) {
  const savedCullState: Array<{ mesh: THREE.Mesh; culled: boolean }> = [];

  if (scene.environment) {
    gl.initTexture(scene.environment);
  }

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    savedCullState.push({ mesh, culled: mesh.frustumCulled });
    mesh.frustumCulled = false;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (!mat) continue;
      const std = mat as THREE.MeshStandardMaterial;
      const textures = [
        std.map,
        std.normalMap,
        std.roughnessMap,
        std.metalnessMap,
        std.aoMap,
        std.emissiveMap,
      ];
      for (const tex of textures) {
        if (tex) {
          gl.initTexture(tex);
        }
      }
    }
  });

  try {
    gl.compile(scene, camera);
  } finally {
    for (const entry of savedCullState) {
      entry.mesh.frustumCulled = entry.culled;
    }
  }
}

interface ScenePrewarmerProps {
  sunLight: THREE.DirectionalLight;
  lightingMode: LightingMode;
  graphicsQuality: GraphicsQuality;
  showMarkers: boolean;
  highContrast: boolean;
  isIntroActive: boolean;
  isModalOpen: boolean;
  activeStationId: StationId | null;
}

export function ScenePrewarmer({
  sunLight,
  lightingMode,
  graphicsQuality,
  showMarkers,
  highContrast,
  isIntroActive,
  isModalOpen,
  activeStationId,
}: ScenePrewarmerProps) {
  const { gl, scene, camera, size, viewport, invalidate } = useThree();
  const { active } = useProgress();
  const warmupFramesRef = useRef(0);
  const fullPrewarmedRef = useRef(false);

  const triggerShadowBakeAndWarmup = useCallback(
    (frames = 3) => {
      gl.shadowMap.autoUpdate = false;
      sunLight.shadow.autoUpdate = false;
      sunLight.shadow.needsUpdate = true;
      gl.shadowMap.needsUpdate = true;
      warmupFramesRef.current = Math.max(warmupFramesRef.current, frames);
      invalidate();
    },
    [gl, invalidate, sunLight]
  );

  const triggerWarmupOnly = useCallback(
    (frames = 2) => {
      warmupFramesRef.current = Math.max(warmupFramesRef.current, frames);
      invalidate();
    },
    [invalidate]
  );

  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false;
    sunLight.shadow.autoUpdate = false;

    if (graphicsQuality === 'laptop') {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.92;
    } else {
      gl.toneMapping = THREE.NoToneMapping;
      gl.toneMappingExposure = 0.84;
    }

    triggerShadowBakeAndWarmup(3);
  }, [gl, graphicsQuality, lightingMode, sunLight, triggerShadowBakeAndWarmup]);

  useEffect(() => {
    const unsubModels = subscribeModelMounts(() => {
      triggerShadowBakeAndWarmup(3);
    });
    const unsubTextures = subscribeTextureLoads(() => {
      triggerWarmupOnly(2);
    });
    return () => {
      unsubModels();
      unsubTextures();
    };
  }, [triggerShadowBakeAndWarmup, triggerWarmupOnly]);

  useEffect(() => {
    if (active || fullPrewarmedRef.current) return;
    const raf = requestAnimationFrame(() => {
      fullPrewarmedRef.current = true;
      prewarmScene(gl, scene, camera);
      triggerShadowBakeAndWarmup(3);
    });
    return () => cancelAnimationFrame(raf);
  }, [active, camera, gl, scene, triggerShadowBakeAndWarmup]);

  useEffect(() => {
    triggerWarmupOnly(2);
  }, [
    activeStationId,
    highContrast,
    isIntroActive,
    isModalOpen,
    showMarkers,
    size.height,
    size.width,
    triggerWarmupOnly,
    viewport.dpr,
  ]);

  useFrame(() => {
    if (warmupFramesRef.current > 0) {
      warmupFramesRef.current -= 1;
      if (warmupFramesRef.current > 0) {
        invalidate();
      }
    }
  });

  return null;
}
