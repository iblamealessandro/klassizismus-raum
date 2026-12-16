import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface PbrTextureSet {
  diff: THREE.Texture;
  nor: THREE.Texture;
  rough: THREE.Texture;
}

const textureLoader = new THREE.TextureLoader();
const pbrCache = new Map<string, PbrTextureSet>();
let monoMarbleCache: PbrTextureSet | null = null;
const textureLoadListeners = new Set<() => void>();

export function subscribeTextureLoads(cb: () => void): () => void {
  textureLoadListeners.add(cb);
  return () => {
    textureLoadListeners.delete(cb);
  };
}

function notifyTextureLoaded() {
  for (const cb of textureLoadListeners) {
    cb();
  }
}

function configureTexture(
  tex: THREE.Texture,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.Texture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function configureMonolithicMarbleTile(
  tex: THREE.Texture,
  isColor: boolean
): THREE.Texture {
  // Crop cleanly inside a single continuous marble slab of marble_01 (avoiding 4x4 mortar joints)
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(0.21, 0.21);
  tex.offset.set(0.52, 0.27);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function usePbrTextureSet(
  slug: 'herringbone_parquet' | 'marble_01' | 'plastered_wall_02',
  repeatX = 1,
  repeatY = 1
): PbrTextureSet {
  const key = `${slug}-${repeatX}x${repeatY}`;

  const set = useMemo(() => {
    const cached = pbrCache.get(key);
    if (cached) return cached;

    const base = `/assets/textures/${slug}`;
    const diff = configureTexture(
      textureLoader.load(`${base}/diff.jpg`, notifyTextureLoaded),
      repeatX,
      repeatY,
      true
    );
    const nor = configureTexture(
      textureLoader.load(`${base}/nor_gl.jpg`, notifyTextureLoaded),
      repeatX,
      repeatY,
      false
    );
    const rough = configureTexture(
      textureLoader.load(`${base}/rough.jpg`, notifyTextureLoaded),
      repeatX,
      repeatY,
      false
    );

    const bundle: PbrTextureSet = { diff, nor, rough };
    pbrCache.set(key, bundle);
    return bundle;
  }, [key, repeatX, repeatY, slug]);

  useEffect(() => {
    set.diff.repeat.set(repeatX, repeatY);
    set.nor.repeat.set(repeatX, repeatY);
    set.rough.repeat.set(repeatX, repeatY);
  }, [repeatX, repeatY, set]);

  return set;
}

export function useMonolithicMarblePbr(): PbrTextureSet {
  return useMemo(() => {
    if (monoMarbleCache) return monoMarbleCache;

    const base = '/assets/textures/marble_01';
    const diff = configureMonolithicMarbleTile(
      textureLoader.load(`${base}/diff.jpg`, notifyTextureLoaded),
      true
    );
    const nor = configureMonolithicMarbleTile(
      textureLoader.load(`${base}/nor_gl.jpg`, notifyTextureLoaded),
      false
    );
    const rough = configureMonolithicMarbleTile(
      textureLoader.load(`${base}/rough.jpg`, notifyTextureLoaded),
      false
    );

    monoMarbleCache = { diff, nor, rough };
    return monoMarbleCache;
  }, []);
}
