/// <reference types="vite/client" />

export interface MuseumPerfMetrics {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  lastFrameTimeMs: number;
  avgFrameTimeMs: number;
  totalRenderedFrames: number;
  totalShadowBakes: number;
  activeLights: number;
  shadowCasterLights: number;
  shadowAutoUpdate: boolean;
  dpr: number;
  gpuRenderer: string;
}

export interface MuseumPerfSample {
  idleOrActiveFps: number;
  shadowUpdatesPerSec: number;
  metrics: MuseumPerfMetrics;
}

declare global {
  interface Window {
    __getMuseumMetrics?: () => MuseumPerfMetrics;
    __sampleMuseumPerf?: (durationMs?: number) => Promise<MuseumPerfSample>;
  }
}
