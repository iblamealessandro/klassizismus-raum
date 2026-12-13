import * as THREE from 'three';

export interface ObstacleAabb {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const WALK_BOUNDS = {
  minX: -4.0,
  maxX: 4.0,
  minZ: -3.0,
  maxZ: 3.0,
} as const;

// Center Stele ([-0.60, 0, 0.35]) + Canova Statue ([0.68, 0, 0.35])
export const CENTER_EXHIBITS_AABB: ObstacleAabb = {
  minX: -1.32,
  maxX: 1.30,
  minZ: -0.30,
  maxZ: 0.90,
};

// Velvet Bench ([0, 0, 2.35])
export const BENCH_AABB: ObstacleAabb = {
  minX: -1.24,
  maxX: 1.24,
  minZ: 1.85,
  maxZ: 2.83,
};

const OBSTACLE_AABBS: ObstacleAabb[] = [CENTER_EXHIBITS_AABB, BENCH_AABB];

export function clampToValidWalkPoint(x: number, z: number): [number, number] {
  let cx = THREE.MathUtils.clamp(x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  let cz = THREE.MathUtils.clamp(z, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);

  for (const box of OBSTACLE_AABBS) {
    if (cx > box.minX && cx < box.maxX && cz > box.minZ && cz < box.maxZ) {
      const dLeft = Math.abs(cx - box.minX);
      const dRight = Math.abs(box.maxX - cx);
      const dBack = Math.abs(cz - box.minZ);
      const dFront = Math.abs(box.maxZ - cz);
      const m = Math.min(dLeft, dRight, dBack, dFront);

      if (m === dFront) cz = box.maxZ;
      else if (m === dBack) cz = box.minZ;
      else if (m === dLeft) cx = box.minX;
      else cx = box.maxX;

      cx = THREE.MathUtils.clamp(cx, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
      cz = THREE.MathUtils.clamp(cz, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);
    }
  }

  return [cx, cz];
}

export function clampWalkVector(pos: THREE.Vector3, eyeY = 1.65): void {
  const [cx, cz] = clampToValidWalkPoint(pos.x, pos.z);
  pos.x = cx;
  pos.y = eyeY;
  pos.z = cz;
}

function segmentIntersectsAabb(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  box: ObstacleAabb
): boolean {
  const minX = box.minX + 0.02;
  const maxX = box.maxX - 0.02;
  const minZ = box.minZ + 0.02;
  const maxZ = box.maxZ - 0.02;

  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dz = z2 - z1;

  const checks: [number, number][] = [
    [-dx, x1 - minX],
    [dx, maxX - x1],
    [-dz, z1 - minZ],
    [dz, maxZ - z1],
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }

  return t0 <= t1;
}

export function computeDetourWaypoint(
  from: THREE.Vector3,
  to: THREE.Vector3,
  eyeY = 1.65
): THREE.Vector3 | null {
  for (const box of OBSTACLE_AABBS) {
    if (segmentIntersectsAabb(from.x, from.z, to.x, to.z, box)) {
      const midX = (from.x + to.x) * 0.5;
      const leftSide = box.minX - 0.12;
      const rightSide = box.maxX + 0.12;
      const sideX =
        Math.abs(midX - leftSide) <= Math.abs(rightSide - midX) ? leftSide : rightSide;
      const midZ = (box.minZ + box.maxZ) * 0.5;
      const [wx, wz] = clampToValidWalkPoint(sideX, midZ);
      return new THREE.Vector3(wx, eyeY, wz);
    }
  }
  return null;
}
