import * as THREE from 'three';

export const WALK_BOUNDS = {
  minX: -4.2,
  maxX: 4.2,
  minZ: -3.2,
  maxZ: 3.2,
} as const;

export const STELE_OBSTACLE = {
  x: 0,
  z: 0.55,
  radius: 0.74,
} as const;

export function isValidWalkPoint(x: number, z: number): boolean {
  if (
    x < WALK_BOUNDS.minX ||
    x > WALK_BOUNDS.maxX ||
    z < WALK_BOUNDS.minZ ||
    z > WALK_BOUNDS.maxZ
  ) {
    return false;
  }

  const dist = Math.hypot(x - STELE_OBSTACLE.x, z - STELE_OBSTACLE.z);
  return dist >= STELE_OBSTACLE.radius;
}

export function clampToValidWalkPoint(x: number, z: number): [number, number] {
  let cx = THREE.MathUtils.clamp(x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  let cz = THREE.MathUtils.clamp(z, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);

  const dx = cx - STELE_OBSTACLE.x;
  const dz = cz - STELE_OBSTACLE.z;
  const dist = Math.hypot(dx, dz);

  if (dist < STELE_OBSTACLE.radius) {
    if (dist > 1e-5) {
      cx = STELE_OBSTACLE.x + (dx / dist) * STELE_OBSTACLE.radius;
      cz = STELE_OBSTACLE.z + (dz / dist) * STELE_OBSTACLE.radius;
    } else {
      cx = STELE_OBSTACLE.x;
      cz = STELE_OBSTACLE.z + STELE_OBSTACLE.radius;
    }
    cx = THREE.MathUtils.clamp(cx, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
    cz = THREE.MathUtils.clamp(cz, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);
  }

  return [cx, cz];
}

export function clampWalkVector(pos: THREE.Vector3, eyeY = 1.65): void {
  const [cx, cz] = clampToValidWalkPoint(pos.x, pos.z);
  pos.x = cx;
  pos.y = eyeY;
  pos.z = cz;
}

export function slideWalkStep(
  prevX: number,
  prevZ: number,
  deltaX: number,
  deltaZ: number
): [number, number] {
  const tryX = THREE.MathUtils.clamp(prevX + deltaX, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  const tryZ = THREE.MathUtils.clamp(prevZ + deltaZ, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);
  return clampToValidWalkPoint(tryX, tryZ);
}

export function computeSlideVelocity(
  curX: number,
  curZ: number,
  goalX: number,
  goalZ: number,
  stepDist: number
): [number, number] {
  const dx = goalX - curX;
  const dz = goalZ - curZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-5 || stepDist <= 0) {
    return [curX, curZ];
  }

  const move = Math.min(dist, stepDist);
  const stepX = (dx / dist) * move;
  const stepZ = (dz / dist) * move;

  const [nx, nz] = slideWalkStep(curX, curZ, stepX, stepZ);
  const moved = Math.hypot(nx - curX, nz - curZ);

  // If moving almost head-on into the circular stele boundary stalls progress, slide tangentially
  const distToStele = Math.hypot(curX - STELE_OBSTACLE.x, curZ - STELE_OBSTACLE.z);
  if (distToStele <= STELE_OBSTACLE.radius + 0.08 && moved < move * 0.35) {
    const rx = (curX - STELE_OBSTACLE.x) / Math.max(distToStele, 1e-4);
    const rz = (curZ - STELE_OBSTACLE.z) / Math.max(distToStele, 1e-4);
    const tx1 = -rz;
    const tz1 = rx;
    const dot1 = tx1 * (goalX - curX) + tz1 * (goalZ - curZ);
    const sign = dot1 >= 0 ? 1 : -1;
    return slideWalkStep(curX, curZ, sign * tx1 * move, sign * tz1 * move);
  }

  return [nx, nz];
}
