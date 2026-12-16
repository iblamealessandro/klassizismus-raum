import { useEffect, useRef } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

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

export function ScenePrewarmer() {
  const { gl, scene, camera } = useThree();
  const { active } = useProgress();
  const initialPrewarmedRef = useRef(false);
  const fullPrewarmedRef = useRef(false);

  useEffect(() => {
    if (initialPrewarmedRef.current) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        initialPrewarmedRef.current = true;
        prewarmScene(gl, scene, camera);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [camera, gl, scene]);

  useEffect(() => {
    if (active || fullPrewarmedRef.current) return;
    const raf = requestAnimationFrame(() => {
      fullPrewarmedRef.current = true;
      prewarmScene(gl, scene, camera);
    });
    return () => cancelAnimationFrame(raf);
  }, [active, camera, gl, scene]);

  return null;
}
