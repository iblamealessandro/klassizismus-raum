import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface PbrTextureSet {
  diff: THREE.Texture;
  nor: THREE.Texture;
  rough: THREE.Texture;
}

const textureLoader = new THREE.TextureLoader();
const pbrCache = new Map<string, PbrTextureSet>();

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
    const diff = configureTexture(textureLoader.load(`${base}/diff.jpg`), repeatX, repeatY, true);
    const nor = configureTexture(textureLoader.load(`${base}/nor_gl.jpg`), repeatX, repeatY, false);
    const rough = configureTexture(textureLoader.load(`${base}/rough.jpg`), repeatX, repeatY, false);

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
