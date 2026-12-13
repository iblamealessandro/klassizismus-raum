import * as THREE from 'three';

export interface ObstacleAabb {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const WALK_BOUNDS = {
  minX: -3.85,
  maxX: 3.85,
  minZ: -3.2,
  maxZ: 3.8,
} as const;

// Center Stele ([-0.60, 0, 0.35]) + Canova Statue ([0.68, 0, 0.35])
export const CENTER_EXHIBITS_AABB: ObstacleAabb = {
  minX: -1.55,
  maxX: 1.55,
  minZ: -0.5,
  maxZ: 1.15,
};

// Velvet Bench ([0, 0, 2.35])
export const BENCH_AABB: ObstacleAabb = {
  minX: -1.45,
  maxX: 1.45,
  minZ: 1.6,
  maxZ: 3.12,
};

// ~1.5 m clearance around wall pedestals
export const BRANDENBURG_PEDESTAL_AABB: ObstacleAabb = {
  minX: -6.0,
  maxX: -3.12,
  minZ: -3.8,
  maxZ: -1.3,
};

export const BUST_PEDESTAL_AABB: ObstacleAabb = {
  minX: -6.0,
  maxX: -3.52,
  minZ: 2.2,
  maxZ: 5.0,
};

export const ARMCHAIR_PEDESTAL_AABB: ObstacleAabb = {
  minX: 2.98,
  maxX: 6.0,
  minZ: -3.8,
  maxZ: -1.5,
};

export const CANDELABRA_PEDESTALS_AABB: ObstacleAabb = {
  minX: 3.42,
  maxX: 6.0,
  minZ: -1.8,
  maxZ: 1.8,
};

export const CONSOLE_PEDESTAL_AABB: ObstacleAabb = {
  minX: 3.3,
  maxX: 6.0,
  minZ: 1.5,
  maxZ: 4.1,
};

const OBSTACLE_AABBS: ObstacleAabb[] = [
  CENTER_EXHIBITS_AABB,
  BENCH_AABB,
  BRANDENBURG_PEDESTAL_AABB,
  BUST_PEDESTAL_AABB,
  ARMCHAIR_PEDESTAL_AABB,
  CANDELABRA_PEDESTALS_AABB,
  CONSOLE_PEDESTAL_AABB,
];

export function isValidWalkPoint(x: number, z: number): boolean {
  const margin = 0.05;
  if (
    x < WALK_BOUNDS.minX + margin ||
    x > WALK_BOUNDS.maxX - margin ||
    z < WALK_BOUNDS.minZ + margin ||
    z > WALK_BOUNDS.maxZ - margin
  ) {
    return false;
  }

  for (const box of OBSTACLE_AABBS) {
    if (x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ) {
      return false;
    }
  }

  return true;
}

export function clampToValidWalkPoint(x: number, z: number): [number, number] {
  let cx = THREE.MathUtils.clamp(x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  let cz = THREE.MathUtils.clamp(z, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);

  for (let pass = 0; pass < 3; pass += 1) {
    let pushed = false;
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
        pushed = true;
      }
    }
    if (!pushed) break;
  }

  return [cx, cz];
}

export function clampWalkVector(pos: THREE.Vector3, eyeY = 1.65): void {
  const [cx, cz] = clampToValidWalkPoint(pos.x, pos.z);
  pos.x = cx;
  pos.y = eyeY;
  pos.z = cz;
}

const EPS = 0.002;

export function slideWalkStep(
  prevX: number,
  prevZ: number,
  deltaX: number,
  deltaZ: number
): [number, number] {
  const [baseX, baseZ] = clampToValidWalkPoint(prevX, prevZ);

  let tryX = THREE.MathUtils.clamp(baseX + deltaX, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  for (const b of OBSTACLE_AABBS) {
    if (baseZ > b.minZ && baseZ < b.maxZ && tryX > b.minX && tryX < b.maxX) {
      tryX = deltaX >= 0 ? b.minX - EPS : b.maxX + EPS;
      tryX = THREE.MathUtils.clamp(tryX, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
    }
  }

  let tryZ = THREE.MathUtils.clamp(baseZ + deltaZ, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);
  for (const b of OBSTACLE_AABBS) {
    if (tryX > b.minX && tryX < b.maxX && tryZ > b.minZ && tryZ < b.maxZ) {
      tryZ = deltaZ >= 0 ? b.minZ - EPS : b.maxZ + EPS;
      tryZ = THREE.MathUtils.clamp(tryZ, WALK_BOUNDS.minZ, WALK_BOUNDS.maxZ);
    }
  }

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
  const movedX = Math.abs(nx - curX);
  const movedZ = Math.abs(nz - curZ);

  // If Z movement is blocked by an obstacle (e.g. bench or center stele), inject smooth tangential slide
  if (Math.abs(stepZ) > 0.002 && movedZ < Math.abs(stepZ) * 0.25) {
    const blockingBox = OBSTACLE_AABBS.find(
      (b) =>
        nx > b.minX - 0.05 &&
        nx < b.maxX + 0.05 &&
        ((stepZ > 0 && curZ <= b.minZ + 0.05 && goalZ > b.minZ) ||
          (stepZ < 0 && curZ >= b.maxZ - 0.05 && goalZ < b.maxZ))
    );
    if (blockingBox) {
      const distLeft = Math.abs(curX - blockingBox.minX) + Math.abs(goalX - blockingBox.minX);
      const distRight = Math.abs(blockingBox.maxX - curX) + Math.abs(goalX - blockingBox.maxX);
      const dirX = distLeft <= distRight ? -1 : 1;
      return slideWalkStep(curX, curZ, dirX * move, stepZ * 0.35);
    }
  }

  // If X movement is blocked by an obstacle, inject smooth tangential slide along Z
  if (Math.abs(stepX) > 0.002 && movedX < Math.abs(stepX) * 0.25) {
    const blockingBox = OBSTACLE_AABBS.find(
      (b) =>
        nz > b.minZ - 0.05 &&
        nz < b.maxZ + 0.05 &&
        ((stepX > 0 && curX <= b.minX + 0.05 && goalX > b.minX) ||
          (stepX < 0 && curX >= b.maxX - 0.05 && goalX < b.maxX))
    );
    if (blockingBox) {
      const distBack = Math.abs(curZ - blockingBox.minZ) + Math.abs(goalZ - blockingBox.minZ);
      const distFront = Math.abs(blockingBox.maxZ - curZ) + Math.abs(goalZ - blockingBox.maxZ);
      const dirZ = distBack <= distFront ? -1 : 1;
      return slideWalkStep(curX, curZ, stepX * 0.35, dirZ * move);
    }
  }

  return [nx, nz];
}
