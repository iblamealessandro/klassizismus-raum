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
import { GodraysPass, GodraysUpsampleQuality } from 'three-good-godrays';

interface MuseumPostProcessingProps {
  sunLight: THREE.DirectionalLight;
  isEvening: boolean;
}

export function MuseumPostProcessing({
  sunLight,
  isEvening,
}: MuseumPostProcessingProps) {
  const { gl, scene, camera, size, viewport, invalidate } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const n8aoPassRef = useRef<N8AOPostPass | null>(null);
  const godraysPassRef = useRef<GodraysPass | null>(null);
  const fallbackModeRef = useRef(false);

  useEffect(() => {
    if (!gl || !scene || !camera) return;

    gl.toneMapping = THREE.NoToneMapping;
    gl.toneMappingExposure = 0.84;

    let composer: EffectComposer | null = null;
    try {
      composer = new EffectComposer(gl, {
        frameBufferType: THREE.HalfFloatType,
      });

      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      const n8aoPass = new N8AOPostPass(scene, camera, size.width, size.height);
      n8aoPass.setQualityMode('Medium');
      n8aoPass.configuration.halfRes = true;
      n8aoPass.configuration.transparencyAware = false;
      n8aoPass.configuration.gammaCorrection = false;
      n8aoPass.configuration.aoRadius = 0.72;
      n8aoPass.configuration.intensity = 2.05;
      n8aoPass.configuration.distanceFalloff = 0.85;
      composer.addPass(n8aoPass);

      const godraysPass = new GodraysPass(
        sunLight,
        camera as THREE.PerspectiveCamera,
        {
          density: 1 / 128,
          maxDensity: 0.3,
          distanceAttenuation: 2,
          color: new THREE.Color('#ffeed2'),
          raymarchSteps: 26,
          resolutionScale: 0.5,
          upsampleQuality: GodraysUpsampleQuality.LOW,
          blur: true,
          gammaCorrection: false,
        }
      );
      godraysPass.enabled = !isEvening;
      composer.addPass(godraysPass);

      const bloomEffect = new BloomEffect({
        mipmapBlur: true,
        luminanceThreshold: 1.65,
        luminanceSmoothing: 0.15,
        intensity: 0.22,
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
      n8aoPassRef.current = n8aoPass;
      godraysPassRef.current = godraysPass;
      fallbackModeRef.current = false;
      invalidate();
    } catch {
      fallbackModeRef.current = true;
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.92;
      if (composer) {
        composer.dispose();
      }
      composerRef.current = null;
      n8aoPassRef.current = null;
      godraysPassRef.current = null;
    }

    return () => {
      if (composerRef.current) {
        composerRef.current.dispose();
        composerRef.current = null;
      }
      n8aoPassRef.current = null;
      godraysPassRef.current = null;
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.92;
      invalidate();
    };
  }, [camera, gl, invalidate, scene, sunLight]);

  useEffect(() => {
    if (godraysPassRef.current) {
      godraysPassRef.current.enabled = !isEvening;
      invalidate();
    }
  }, [invalidate, isEvening]);

  useEffect(() => {
    if (composerRef.current) {
      composerRef.current.setSize(size.width, size.height);
      invalidate();
    }
  }, [invalidate, size.height, size.width, viewport.dpr]);

  useFrame((_, delta) => {
    gl.toneMappingExposure = 0.84;
    if (fallbackModeRef.current || !composerRef.current) {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.92;
      gl.render(scene, camera);
      return;
    }
    try {
      composerRef.current.render(delta);
    } catch {
      fallbackModeRef.current = true;
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 0.92;
      gl.render(scene, camera);
    }
  }, 1);

  return null;
}
