import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  clampWalkVector,
  computeSlideVelocity,
  slideWalkStep,
} from '../../utils/walkBounds';

interface CameraRigProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  desiredFov: number;
  transitionKey: number;
  walkTarget: [number, number, number] | null;
  walkLookTarget?: [number, number, number] | null;
  walkKey: number;
  isIntroActive: boolean;
  isModalOpen: boolean;
}

const EYE_Y = 1.65;
const MIN_PITCH = THREE.MathUtils.degToRad(-70);
const MAX_PITCH = THREE.MathUtils.degToRad(75);
const MIN_FOV = 26;
const MAX_FOV = 74;
const DRAG_SENSITIVITY = 0.0016;
const GLIDE_DURATION_MS = 750;

function computeYawPitch(
  from: THREE.Vector3,
  lookAt: THREE.Vector3
): { yaw: number; pitch: number } {
  const dir = lookAt.clone().sub(from);
  const len = Math.max(dir.length(), 0.0001);
  dir.divideScalar(len);
  const yaw = Math.atan2(-dir.x, -dir.z);
  const pitch = THREE.MathUtils.clamp(
    Math.asin(THREE.MathUtils.clamp(dir.y, -0.999, 0.999)),
    MIN_PITCH,
    MAX_PITCH
  );
  return { yaw, pitch };
}

function shortestAngleTarget(current: number, rawTarget: number): number {
  const delta = Math.atan2(
    Math.sin(rawTarget - current),
    Math.cos(rawTarget - current)
  );
  return current + delta;
}

export function CameraRig({
  desiredPosition,
  desiredTarget,
  desiredFov,
  transitionKey,
  walkTarget,
  walkLookTarget = null,
  walkKey,
  isIntroActive,
  isModalOpen,
}: CameraRigProps) {
  const { camera, gl, invalidate } = useThree();

  const currentPosRef = useRef(
    new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2])
  );
  const goalPosRef = useRef(
    new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2])
  );
  const walkLookVecRef = useRef<THREE.Vector3 | null>(null);
  const stallFramesRef = useRef(0);

  const currentYawRef = useRef(0);
  const targetYawRef = useRef(0);
  const currentPitchRef = useRef(0);
  const targetPitchRef = useRef(0);
  const currentFovRef = useRef(desiredFov);
  const targetFovRef = useRef(desiredFov);

  const isGlidingPoseRef = useRef(false);
  const glideStartTimeRef = useRef(0);
  const glideStartPosRef = useRef(new THREE.Vector3());
  const glideStartYawRef = useRef(0);
  const glideStartPitchRef = useRef(0);
  const glideStartFovRef = useRef(desiredFov);
  const isWalkingFloorRef = useRef(false);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragDistanceRef = useRef(0);
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Initialize first-person camera pose once on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    camera.rotation.order = 'YXZ';
    const startPos = new THREE.Vector3(
      desiredPosition[0],
      EYE_Y,
      desiredPosition[2]
    );
    clampWalkVector(startPos, EYE_Y);
    const startLook = new THREE.Vector3(...desiredTarget);
    const { yaw, pitch } = computeYawPitch(startPos, startLook);

    currentPosRef.current.copy(startPos);
    goalPosRef.current.copy(startPos);
    currentYawRef.current = yaw;
    targetYawRef.current = yaw;
    currentPitchRef.current = pitch;
    targetPitchRef.current = pitch;
    currentFovRef.current = desiredFov;
    targetFovRef.current = desiredFov;

    camera.position.copy(startPos);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = desiredFov;
    persp.updateProjectionMatrix();
    invalidate();
  }, [camera, desiredFov, desiredPosition, desiredTarget, invalidate]);

  // Static center-overview pose while intro is active (0 FPS at idle)
  useEffect(() => {
    if (!isIntroActive) return;
    camera.rotation.order = 'YXZ';
    const introPos = new THREE.Vector3(0, EYE_Y, 3.2);
    const introLook = new THREE.Vector3(0, 1.85, -4.5);
    const { yaw, pitch } = computeYawPitch(introPos, introLook);
    camera.position.copy(introPos);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    invalidate();
  }, [camera, invalidate, isIntroActive]);

  // Preset camera glide (station / zone / floor plan / wall focus)
  useEffect(() => {
    if (transitionKey === 0) return;
    const nextPos = new THREE.Vector3(
      desiredPosition[0],
      EYE_Y,
      desiredPosition[2]
    );
    const nextLook = new THREE.Vector3(...desiredTarget);
    const { yaw, pitch } = computeYawPitch(nextPos, nextLook);

    goalPosRef.current.copy(nextPos);
    walkLookVecRef.current = null;
    stallFramesRef.current = 0;
    glideStartTimeRef.current = performance.now();
    glideStartPosRef.current.copy(currentPosRef.current);
    glideStartYawRef.current = currentYawRef.current;
    glideStartPitchRef.current = currentPitchRef.current;
    glideStartFovRef.current = currentFovRef.current;
    targetYawRef.current = shortestAngleTarget(currentYawRef.current, yaw);
    targetPitchRef.current = pitch;
    targetFovRef.current = THREE.MathUtils.clamp(desiredFov, MIN_FOV, MAX_FOV);
    isGlidingPoseRef.current = true;
    isWalkingFloorRef.current = false;
    invalidate();
  }, [desiredFov, desiredPosition, desiredTarget, invalidate, transitionKey]);

  // Floor click walk glide with smooth AABB sliding (optional wall look target)
  useEffect(() => {
    if (walkKey === 0 || !walkTarget) return;
    const nextPos = new THREE.Vector3(walkTarget[0], EYE_Y, walkTarget[2]);
    clampWalkVector(nextPos, EYE_Y);
    goalPosRef.current.copy(nextPos);
    walkLookVecRef.current = walkLookTarget
      ? new THREE.Vector3(...walkLookTarget)
      : null;
    stallFramesRef.current = 0;
    isWalkingFloorRef.current = true;
    isGlidingPoseRef.current = false;
    invalidate();
  }, [invalidate, walkKey, walkLookTarget, walkTarget]);

  // Pointer look drag (mouse + touch) + PointerLock + Wheel FOV zoom
  useEffect(() => {
    const dom = gl.domElement;

    const applyLookDelta = (dx: number, dy: number) => {
      dragDistanceRef.current += Math.hypot(dx, dy);
      if (dragDistanceRef.current > 2) {
        isGlidingPoseRef.current = false;
        isWalkingFloorRef.current = false;
        walkLookVecRef.current = null;
      }

      const nextYaw = currentYawRef.current + dx * DRAG_SENSITIVITY;
      const nextPitch = THREE.MathUtils.clamp(
        currentPitchRef.current + dy * DRAG_SENSITIVITY,
        MIN_PITCH,
        MAX_PITCH
      );

      currentYawRef.current = nextYaw;
      targetYawRef.current = nextYaw;
      currentPitchRef.current = nextPitch;
      targetPitchRef.current = nextPitch;
      camera.rotation.set(nextPitch, nextYaw, 0, 'YXZ');
      invalidate();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isIntroActive || isModalOpen) return;
      if (e.pointerType !== 'touch' && e.button !== 0) return;
      isDraggingRef.current = true;
      dragDistanceRef.current = 0;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      targetYawRef.current = currentYawRef.current;
      targetPitchRef.current = currentPitchRef.current;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isIntroActive || isModalOpen) return;
      if (document.pointerLockElement === dom) {
        if (e.movementX !== 0 || e.movementY !== 0) {
          applyLookDelta(-e.movementX, -e.movementY);
        }
        return;
      }
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (dx !== 0 || dy !== 0) {
        applyLookDelta(dx, dy);
      }
    };

    const stopDragging = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      targetYawRef.current = currentYawRef.current;
      targetPitchRef.current = currentPitchRef.current;
    };

    const onWheel = (e: WheelEvent) => {
      if (isIntroActive || isModalOpen) return;
      e.preventDefault();
      targetFovRef.current = THREE.MathUtils.clamp(
        targetFovRef.current + e.deltaY * 0.025,
        MIN_FOV,
        MAX_FOV
      );
      invalidate();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [camera, gl.domElement, invalidate, isIntroActive, isModalOpen]);

  // WASD + Arrow keys smooth walking with AABB sliding
  useEffect(() => {
    const walkCodes = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (isIntroActive || isModalOpen) return;
      if (walkCodes.has(e.code)) {
        if (e.code.startsWith('Arrow')) {
          e.preventDefault();
        }
        pressedKeysRef.current.add(e.code);
        isGlidingPoseRef.current = false;
        isWalkingFloorRef.current = false;
        walkLookVecRef.current = null;
        invalidate();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code);
    };

    const onBlur = () => {
      pressedKeysRef.current.clear();
      isDraggingRef.current = false;
      targetYawRef.current = currentYawRef.current;
      targetPitchRef.current = currentPitchRef.current;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [invalidate, isIntroActive, isModalOpen]);

  useFrame((_, rawDelta) => {
    if (isIntroActive) {
      return;
    }

    const delta = Math.min(rawDelta, 0.05);
    const persp = camera as THREE.PerspectiveCamera;
    camera.rotation.order = 'YXZ';
    let needsNextFrame = false;

    if (isGlidingPoseRef.current) {
      const elapsed = performance.now() - glideStartTimeRef.current;
      const rawT = Math.min(1, Math.max(0, elapsed / GLIDE_DURATION_MS));
      const easeT =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      currentPosRef.current.lerpVectors(
        glideStartPosRef.current,
        goalPosRef.current,
        easeT
      );
      currentYawRef.current = THREE.MathUtils.lerp(
        glideStartYawRef.current,
        targetYawRef.current,
        easeT
      );
      currentPitchRef.current = THREE.MathUtils.lerp(
        glideStartPitchRef.current,
        targetPitchRef.current,
        easeT
      );
      currentFovRef.current = THREE.MathUtils.lerp(
        glideStartFovRef.current,
        targetFovRef.current,
        easeT
      );
      persp.fov = currentFovRef.current;
      persp.updateProjectionMatrix();

      if (rawT >= 1) {
        currentPosRef.current.copy(goalPosRef.current);
        currentYawRef.current = targetYawRef.current;
        currentPitchRef.current = targetPitchRef.current;
        currentFovRef.current = targetFovRef.current;
        persp.fov = currentFovRef.current;
        persp.updateProjectionMatrix();
        isGlidingPoseRef.current = false;
      } else {
        needsNextFrame = true;
      }
    } else {
      const fovDiff = Math.abs(currentFovRef.current - targetFovRef.current);
      if (fovDiff > 0.02) {
        const fovAlpha = 1 - Math.exp(-9 * delta);
        currentFovRef.current = THREE.MathUtils.lerp(
          currentFovRef.current,
          targetFovRef.current,
          fovAlpha
        );
        if (Math.abs(currentFovRef.current - targetFovRef.current) <= 0.02) {
          currentFovRef.current = targetFovRef.current;
        } else {
          needsNextFrame = true;
        }
        persp.fov = currentFovRef.current;
        persp.updateProjectionMatrix();
      }

      if (isWalkingFloorRef.current) {
        const prevX = currentPosRef.current.x;
        const prevZ = currentPosRef.current.z;
        const dist = Math.hypot(
          goalPosRef.current.x - prevX,
          goalPosRef.current.z - prevZ
        );

        if (dist < 0.025) {
          currentPosRef.current.copy(goalPosRef.current);
          isWalkingFloorRef.current = false;
          walkLookVecRef.current = null;
        } else {
          const stepDist = Math.min(dist, Math.max(1.9, dist * 4.0) * delta);
          const [nx, nz] = computeSlideVelocity(
            prevX,
            prevZ,
            goalPosRef.current.x,
            goalPosRef.current.z,
            stepDist
          );
          currentPosRef.current.set(nx, EYE_Y, nz);

          const moved = Math.hypot(nx - prevX, nz - prevZ);
          if (moved < 0.0004) {
            stallFramesRef.current += 1;
            if (stallFramesRef.current >= 12) {
              isWalkingFloorRef.current = false;
              walkLookVecRef.current = null;
            } else {
              needsNextFrame = true;
            }
          } else {
            stallFramesRef.current = 0;
            needsNextFrame = true;
          }
        }

        if (walkLookVecRef.current) {
          const { yaw, pitch } = computeYawPitch(
            currentPosRef.current,
            walkLookVecRef.current
          );
          const lookAlpha = 1 - Math.exp(-5.5 * delta);
          const nextYaw = shortestAngleTarget(currentYawRef.current, yaw);
          currentYawRef.current = THREE.MathUtils.lerp(
            currentYawRef.current,
            nextYaw,
            lookAlpha
          );
          currentPitchRef.current = THREE.MathUtils.lerp(
            currentPitchRef.current,
            pitch,
            lookAlpha
          );
          targetYawRef.current = currentYawRef.current;
          targetPitchRef.current = currentPitchRef.current;
          if (
            isWalkingFloorRef.current ||
            Math.abs(nextYaw - currentYawRef.current) > 0.005 ||
            Math.abs(pitch - currentPitchRef.current) > 0.005
          ) {
            needsNextFrame = true;
          }
        } else {
          currentYawRef.current = targetYawRef.current;
          currentPitchRef.current = targetPitchRef.current;
        }
      } else {
        currentYawRef.current = targetYawRef.current;
        currentPitchRef.current = targetPitchRef.current;

        if (!isModalOpen && pressedKeysRef.current.size > 0) {
          const keys = pressedKeysRef.current;
          const yaw = currentYawRef.current;
          const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
          const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
          const move = new THREE.Vector3();

          if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
          if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
          if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
          if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);

          if (move.lengthSq() > 0) {
            move.normalize().multiplyScalar(delta * 2.6);
            const [nx, nz] = slideWalkStep(
              currentPosRef.current.x,
              currentPosRef.current.z,
              move.x,
              move.z
            );
            currentPosRef.current.set(nx, EYE_Y, nz);
          }
          needsNextFrame = true;
        }
      }
    }

    camera.position.copy(currentPosRef.current);
    camera.rotation.set(
      currentPitchRef.current,
      currentYawRef.current,
      0,
      'YXZ'
    );

    if (needsNextFrame) {
      invalidate();
    }
  });

  return null;
}
