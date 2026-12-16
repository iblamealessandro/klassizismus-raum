import type { GraphicsQuality } from '../types/museum';

export const GRAPHICS_STORAGE_KEY = 'klassizismus-graphics-quality';

const WEAK_GPU_PATTERNS = [
  'swiftshader',
  'llvmpipe',
  'softpipe',
  'basic render',
  'microsoft basic',
  'software',
  'vmware',
  'virtualbox',
  'virgl',
  'uhd',
  'iris',
  'hd graphics',
  'radeon(tm) graphics',
  'vega 3',
  'vega 6',
  'vega 7',
  'vega 8',
  'vega 9',
  'vega 10',
  'vega 11',
  'radeon r2',
  'radeon r3',
  'radeon r4',
  'radeon r5',
  'radeon r6',
  'radeon r7',
  'radeon 610m',
  'radeon 660m',
  'radeon pro 4',
  'radeon pro 55',
  'radeon pro 56',
  'geforce mx',
  '920m',
  '930m',
  '940m',
  'mali',
  'adreno',
  'powervr',
];

const DEDICATED_OR_STRONG_PATTERNS = [
  'rtx',
  'gtx',
  'geforce',
  'radeon rx',
  'arc',
  'apple m',
];

function isWeakGpuString(info: string): boolean {
  if (info.includes('intel') && !info.includes('arc')) {
    return true;
  }
  return WEAK_GPU_PATTERNS.some((pattern) => info.includes(pattern));
}

function isKnownStrongGpuString(info: string): boolean {
  return DEDICATED_OR_STRONG_PATTERNS.some((pattern) => info.includes(pattern));
}

export function detectInitialGraphicsQuality(): GraphicsQuality {
  try {
    const saved = window.localStorage.getItem(GRAPHICS_STORAGE_KEY);
    if (saved === 'laptop' || saved === 'high') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }

  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return 'laptop';
    }

    let rendererStr = '';
    let vendorStr = '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const r = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      const v = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
      if (typeof r === 'string') rendererStr = r;
      if (typeof v === 'string') vendorStr = v;
    }
    if (!rendererStr) {
      const r = gl.getParameter(gl.RENDERER);
      if (typeof r === 'string') rendererStr = r;
    }
    if (!vendorStr) {
      const v = gl.getParameter(gl.VENDOR);
      if (typeof v === 'string') vendorStr = v;
    }

    const info = `${vendorStr} ${rendererStr}`.toLowerCase();

    if (isWeakGpuString(info)) {
      return 'laptop';
    }

    if (!isKnownStrongGpuString(info)) {
      const isMobileUa =
        typeof navigator !== 'undefined' &&
        /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
      const cores =
        typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
          ? navigator.hardwareConcurrency
          : 8;
      if (isMobileUa || cores <= 4) {
        return 'laptop';
      }
    }

    return 'high';
  } catch {
    return 'laptop';
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore context cleanup errors
    }
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
