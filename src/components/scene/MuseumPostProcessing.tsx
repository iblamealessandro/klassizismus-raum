import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { N8AOPostPass } from 'n8ao';
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  SMAAPreset,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from 'postprocessing';
import * as THREE from 'three';
import { GodraysPass } from 'three-good-godrays';

interface MuseumPostProcessingProps {
  sunLight: THREE.DirectionalLight;
  isEvening: boolean;
}

export function MuseumPostProcessing({
  sunLight,
  isEvening,
}: MuseumPostProcessingProps) {
  const { gl, scene, camera, size, viewport } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const godraysPassRef = useRef<GodraysPass | null>(null);
  const fallbackModeRef = useRef(false);

  useEffect(() => {
    if (!gl || !scene || !camera) return;

    let composer: EffectComposer | null = null;
    try {
      composer = new EffectComposer(gl, {
        frameBufferType: THREE.HalfFloatType,
      });

      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      const n8aoPass = new N8AOPostPass(scene, camera, size.width, size.height);
      n8aoPass.configuration.gammaCorrection = false;
      n8aoPass.configuration.aoRadius = 0.65;
      n8aoPass.configuration.intensity = 1.85;
      n8aoPass.configuration.distanceFalloff = 0.8;
      composer.addPass(n8aoPass);

      const godraysPass = new GodraysPass(
        sunLight,
        camera as THREE.PerspectiveCamera,
        {
          density: 1 / 128,
          maxDensity: 0.42,
          distanceAttenuation: 2,
          color: new THREE.Color('#ffeed2'),
          raymarchSteps: 60,
          blur: true,
          gammaCorrection: false,
        }
      );
      godraysPass.enabled = !isEvening;
      composer.addPass(godraysPass);

      const bloomEffect = new BloomEffect({
        mipmapBlur: true,
        luminanceThreshold: 1.15,
        intensity: 0.3,
      });

      const vignetteEffect = new VignetteEffect({
        eskil: false,
        offset: 0.22,
        darkness: 0.34,
      });

      const smaaEffect = new SMAAEffect({
        preset: SMAAPreset.HIGH,
      });

      const toneMappingEffect = new ToneMappingEffect({
        mode: ToneMappingMode.ACES_FILMIC,
      });

      const effectPass = new EffectPass(
        camera,
        bloomEffect,
        vignetteEffect,
        smaaEffect,
        toneMappingEffect
      );
      composer.addPass(effectPass);

      composerRef.current = composer;
      godraysPassRef.current = godraysPass;
      fallbackModeRef.current = false;
    } catch {
      fallbackModeRef.current = true;
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.05;
      if (composer) {
        composer.dispose();
      }
      composerRef.current = null;
      godraysPassRef.current = null;
    }

    return () => {
      if (composerRef.current) {
        composerRef.current.dispose();
        composerRef.current = null;
      }
      godraysPassRef.current = null;
    };
  }, [camera, gl, scene, sunLight]);

  useEffect(() => {
    if (godraysPassRef.current) {
      godraysPassRef.current.enabled = !isEvening;
    }
  }, [isEvening]);

  useEffect(() => {
    if (composerRef.current) {
      composerRef.current.setSize(size.width, size.height);
    }
  }, [size.height, size.width, viewport.dpr]);

  useFrame((_, delta) => {
    if (fallbackModeRef.current || !composerRef.current) {
      gl.render(scene, camera);
      return;
    }
    try {
      composerRef.current.render(delta);
    } catch {
      fallbackModeRef.current = true;
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.05;
      gl.render(scene, camera);
    }
  }, 1);

  return null;
}
