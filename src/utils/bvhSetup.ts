import * as THREE from 'three';
import {
  acceleratedRaycast,
  computeBoundsTree,
  disposeBoundsTree,
} from 'three-mesh-bvh';

let bvhInitialized = false;

export function initMeshBvh(): void {
  if (bvhInitialized) return;
  bvhInitialized = true;
  Object.assign(THREE.BufferGeometry.prototype, {
    computeBoundsTree,
    disposeBoundsTree,
  });
  THREE.Mesh.prototype.raycast = acceleratedRaycast;
}

initMeshBvh();
