import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const _pos = new THREE.Vector3();
const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _mat = new THREE.Matrix4();
const _color = new THREE.Color();

export function transformGeometry(
  geo: THREE.BufferGeometry,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  colorHex?: string
): THREE.BufferGeometry {
  _pos.set(pos[0], pos[1], pos[2]);
  _euler.set(rot[0], rot[1], rot[2], 'XYZ');
  _quat.setFromEuler(_euler);
  _mat.compose(_pos, _quat, _scale);
  return transformGeometryByMatrix(geo, _mat, colorHex);
}

export function transformGeometryByMatrix(
  geo: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
  colorHex?: string
): THREE.BufferGeometry {
  geo.applyMatrix4(matrix);

  if (colorHex !== undefined) {
    _color.set(colorHex);
    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      colors[i * 3] = _color.r;
      colors[i * 3 + 1] = _color.g;
      colors[i * 3 + 2] = _color.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }

  return geo;
}

export function mergeOwnedGeometries(
  parts: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  if (parts.length === 0) {
    return new THREE.BufferGeometry();
  }

  const hasMixedIndexing =
    parts.some((p) => p.index !== null) && parts.some((p) => p.index === null);

  const normalized = hasMixedIndexing
    ? parts.map((p) => {
        if (p.index === null) return p;
        const nonIdx = p.toNonIndexed();
        p.dispose();
        return nonIdx;
      })
    : parts;

  const merged = mergeGeometries(normalized, false);
  for (const part of normalized) {
    part.dispose();
  }

  if (!merged) {
    return new THREE.BufferGeometry();
  }
  merged.computeBoundingSphere();
  return merged;
}
