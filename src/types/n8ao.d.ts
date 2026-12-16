declare module 'n8ao' {
  import type * as THREE from 'three';
  import type { Pass } from 'postprocessing';

  export interface N8AOConfiguration {
    aoRadius: number;
    distanceFalloff: number;
    intensity: number;
    aoSamples?: number;
    denoiseSamples?: number;
    gammaCorrection: boolean;
    halfRes?: boolean;
    screenSpaceRadius?: boolean;
    transparencyAware?: boolean;
    [key: string]: unknown;
  }

  export class N8AOPostPass extends Pass {
    configuration: N8AOConfiguration;
    constructor(
      scene?: THREE.Scene,
      camera?: THREE.Camera,
      width?: number,
      height?: number
    );
    setSize(width: number, height: number): void;
    setQualityMode(
      mode: 'Performance' | 'Low' | 'Medium' | 'High' | 'Ultra'
    ): void;
    dispose(): void;
  }
}
