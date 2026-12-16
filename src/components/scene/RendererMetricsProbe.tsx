import { useEffect } from 'react';
import { addAfterEffect, addEffect, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MuseumPerfMetrics } from '../../vite-env';

function readGpuRenderer(gl: THREE.WebGLRenderer): string {
  try {
    const ctx = gl.getContext();
    const debugInfo = ctx.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const unmasked = ctx.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      if (typeof unmasked === 'string' && unmasked.trim().length > 0) {
        return unmasked.trim();
      }
    }
    const masked = ctx.getParameter(ctx.RENDERER);
    return typeof masked === 'string' && masked.trim().length > 0
      ? masked.trim()
      : 'unknown';
  } catch {
    return 'unknown';
  }
}

export function RendererMetricsProbe() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const prevAutoReset = gl.info.autoReset;
    gl.info.autoReset = false;

    const gpuRenderer = readGpuRenderer(gl);
    let frameStart = performance.now();
    let lastFrameTimeMs = 0;
    let totalRenderedFrames = 0;
    let totalShadowBakes = 0;
    const recentFrameTimes: number[] = [];
    let lastMetrics = {
      calls: 0,
      triangles: 0,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
    };

    const originalShadowRender = gl.shadowMap.render.bind(gl.shadowMap);
    gl.shadowMap.render = ((
      lights: THREE.Light[],
      targetScene: THREE.Scene,
      camera: THREE.Camera
    ) => {
      if (
        gl.shadowMap.enabled &&
        (gl.shadowMap.autoUpdate || gl.shadowMap.needsUpdate) &&
        lights.length > 0
      ) {
        totalShadowBakes += 1;
      }
      return originalShadowRender(lights, targetScene, camera);
    }) as typeof gl.shadowMap.render;

    const unsubEffect = addEffect(() => {
      frameStart = performance.now();
      gl.info.reset();
    });

    const unsubAfterEffect = addAfterEffect(() => {
      const dt = Math.max(0.01, performance.now() - frameStart);
      lastFrameTimeMs = Number(dt.toFixed(2));
      totalRenderedFrames += 1;
      recentFrameTimes.push(dt);
      if (recentFrameTimes.length > 25) {
        recentFrameTimes.shift();
      }
      lastMetrics = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      };
    });

    const getMetrics = (): MuseumPerfMetrics => {
      let activeLights = 0;
      let shadowCasterLights = 0;
      scene.traverse((obj) => {
        const light = obj as THREE.Light;
        if (!light.isLight || !light.visible) return;
        if (light.intensity > 0) {
          activeLights += 1;
        }
        if (light.castShadow) {
          shadowCasterLights += 1;
        }
      });

      const avg =
        recentFrameTimes.length > 0
          ? recentFrameTimes.reduce((sum, v) => sum + v, 0) / recentFrameTimes.length
          : 0;

      return {
        calls: lastMetrics.calls,
        triangles: lastMetrics.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        lastFrameTimeMs,
        avgFrameTimeMs: Number(avg.toFixed(2)),
        totalRenderedFrames,
        totalShadowBakes,
        activeLights,
        shadowCasterLights,
        shadowAutoUpdate: gl.shadowMap.autoUpdate,
        dpr: Number(gl.getPixelRatio().toFixed(2)),
        gpuRenderer,
      };
    };

    window.__getMuseumMetrics = getMetrics;
    window.__sampleMuseumPerf = (durationMs = 2000) => {
      const startFrames = totalRenderedFrames;
      const startShadows = totalShadowBakes;
      const startTime = performance.now();
      return new Promise((resolve) => {
        window.setTimeout(() => {
          const elapsedSec = Math.max(0.001, (performance.now() - startTime) / 1000);
          const dFrames = totalRenderedFrames - startFrames;
          const dShadows = totalShadowBakes - startShadows;
          resolve({
            idleOrActiveFps: Number((dFrames / elapsedSec).toFixed(1)),
            shadowUpdatesPerSec: Number((dShadows / elapsedSec).toFixed(1)),
            metrics: getMetrics(),
          });
        }, durationMs);
      });
    };

    return () => {
      unsubEffect();
      unsubAfterEffect();
      gl.shadowMap.render = originalShadowRender;
      gl.info.autoReset = prevAutoReset;
      delete window.__getMuseumMetrics;
      delete window.__sampleMuseumPerf;
    };
  }, [gl, scene]);

  return null;
}
