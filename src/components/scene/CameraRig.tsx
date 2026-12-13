import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraRigProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  desiredFov: number;
  transitionKey: number;
  walkTarget: [number, number, number] | null;
  walkKey: number;
  isIntroActive: boolean;
  isModalOpen: boolean;
}

const EYE_Y = 1.65;
const MIN_PITCH = THREE.MathUtils.degToRad(-70);
const MAX_PITCH = THREE.MathUtils.degToRad(75);
const MIN_FOV = 26;
const MAX_FOV = 58;

const ROOM_WALK_BOUNDS = {
  minX: -4.9,
  maxX: 4.9,
  minZ: -3.9,
  maxZ: 3.9,
};

function clampWalkPosition(pos: THREE.Vector3) {
  pos.x = THREE.MathUtils.clamp(pos.x, ROOM_WALK_BOUNDS.minX, ROOM_WALK_BOUNDS.maxX);
  pos.y = EYE_Y;
  pos.z = THREE.MathUtils.clamp(pos.z, ROOM_WALK_BOUNDS.minZ, ROOM_WALK_BOUNDS.maxZ);

  // Gentle collision push-out from central stele + statue plinths (x: -1.18..1.18, z: -1.35..-0.35)
  if (pos.x > -1.18 && pos.x < 1.18 && pos.z > -1.35 && pos.z < -0.35) {
    const dLeft = Math.abs(pos.x - -1.18);
    const dRight = Math.abs(1.18 - pos.x);
    const dFront = Math.abs(-0.35 - pos.z);
    const dBack = Math.abs(pos.z - -1.35);
    const m = Math.min(dLeft, dRight, dFront, dBack);
    if (m === dFront) pos.z = -0.35;
    else if (m === dBack) pos.z = -1.35;
    else if (m === dLeft) pos.x = -1.18;
    else pos.x = 1.18;
  }

  // Gentle collision push-out from velvet bench (x: -1.15..1.15, z: 1.48..2.32)
  if (pos.x > -1.15 && pos.x < 1.15 && pos.z > 1.48 && pos.z < 2.32) {
    const dFront = Math.abs(2.32 - pos.z);
    const dBack = Math.abs(pos.z - 1.48);
    const dLeft = Math.abs(pos.x - -1.15);
    const dRight = Math.abs(1.15 - pos.x);
    const m = Math.min(dFront, dBack, dLeft, dRight);
    if (m === dFront) pos.z = 2.32;
    else if (m === dBack) pos.z = 1.48;
    else if (m === dLeft) pos.x = -1.15;
    else pos.x = 1.15;
  }
}

function computeYawPitch(from: THREE.Vector3, lookAt: THREE.Vector3): { yaw: number; pitch: number } {
  const dir = lookAt.clone().sub(from);
  const len = Math.max(dir.length(), 0.0001);
  dir.divideScalar(len);
  const yaw = Math.atan2(-dir.x, -dir.z);
  const pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -0.999, 0.999)), MIN_PITCH, MAX_PITCH);
  return { yaw, pitch };
}

function shortestAngleTarget(current: number, rawTarget: number): number {
  const delta = Math.atan2(Math.sin(rawTarget - current), Math.cos(rawTarget - current));
  return current + delta;
}

export function CameraRig({
  desiredPosition,
  desiredTarget,
  desiredFov,
  transitionKey,
  walkTarget,
  walkKey,
  isIntroActive,
  isModalOpen,
}: CameraRigProps) {
  const { camera, gl } = useThree();

  const currentPosRef = useRef(new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2]));
  const goalPosRef = useRef(new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2]));
  const currentYawRef = useRef(0);
  const targetYawRef = useRef(0);
  const currentPitchRef = useRef(0);
  const targetPitchRef = useRef(0);
  const currentFovRef = useRef(desiredFov);
  const targetFovRef = useRef(desiredFov);

  const isGlidingPoseRef = useRef(false);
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
    const startPos = new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2]);
    clampWalkPosition(startPos);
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
  }, [camera, desiredFov, desiredPosition, desiredTarget]);

  // Preset camera glide (station / zone / floor plan)
  useEffect(() => {
    if (transitionKey === 0) return;
    const nextPos = new THREE.Vector3(desiredPosition[0], EYE_Y, desiredPosition[2]);
    clampWalkPosition(nextPos);
    const nextLook = new THREE.Vector3(...desiredTarget);
    const { yaw, pitch } = computeYawPitch(nextPos, nextLook);

    goalPosRef.current.copy(nextPos);
    targetYawRef.current = shortestAngleTarget(currentYawRef.current, yaw);
    targetPitchRef.current = pitch;
    targetFovRef.current = THREE.MathUtils.clamp(desiredFov, MIN_FOV, MAX_FOV);
    isGlidingPoseRef.current = true;
    isWalkingFloorRef.current = false;
  }, [desiredFov, desiredPosition, desiredTarget, transitionKey]);

  // Floor click walk glide (keeps user's look orientation intact)
  useEffect(() => {
    if (walkKey === 0 || !walkTarget) return;
    const nextPos = new THREE.Vector3(walkTarget[0], EYE_Y, walkTarget[2]);
    clampWalkPosition(nextPos);
    goalPosRef.current.copy(nextPos);
    isWalkingFloorRef.current = true;
    isGlidingPoseRef.current = false;
  }, [walkKey, walkTarget]);

  // Pointer look drag + Wheel FOV zoom on canvas element
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (isIntroActive || isModalOpen || e.button !== 0) return;
      isDraggingRef.current = true;
      dragDistanceRef.current = 0;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || isIntroActive || isModalOpen) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      dragDistanceRef.current += Math.hypot(dx, dy);

      if (dragDistanceRef.current > 3) {
        isGlidingPoseRef.current = false;
        isWalkingFloorRef.current = false;
      }

      const sensitivity = 0.0036;
      targetYawRef.current += dx * sensitivity;
      targetPitchRef.current = THREE.MathUtils.clamp(
        targetPitchRef.current + dy * sensitivity,
        MIN_PITCH,
        MAX_PITCH
      );
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (isIntroActive || isModalOpen) return;
      e.preventDefault();
      targetFovRef.current = THREE.MathUtils.clamp(
        targetFovRef.current + e.deltaY * 0.025,
        MIN_FOV,
        MAX_FOV
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement, isIntroActive, isModalOpen]);

  // WASD + Arrow keys smooth walking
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
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code);
    };

    const onBlur = () => {
      pressedKeysRef.current.clear();
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isIntroActive, isModalOpen]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const persp = camera as THREE.PerspectiveCamera;
    camera.rotation.order = 'YXZ';

    if (isIntroActive) {
      const t = clock.getElapsedTime();
      const swayX = Math.sin(t * 0.2) * 0.9;
      camera.position.set(swayX, EYE_Y, 3.6);
      const look = new THREE.Vector3(swayX * 0.35, 1.85, -4.5);
      const { yaw, pitch } = computeYawPitch(camera.position, look);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      return;
    }

    // Smooth look angles damping
    const angleAlpha = 1 - Math.exp(-10 * delta);
    currentYawRef.current = THREE.MathUtils.lerp(
      currentYawRef.current,
      targetYawRef.current,
      angleAlpha
    );
    currentPitchRef.current = THREE.MathUtils.lerp(
      currentPitchRef.current,
      targetPitchRef.current,
      angleAlpha
    );

    // Smooth FOV zoom damping
    const fovAlpha = 1 - Math.exp(-9 * delta);
    if (Math.abs(currentFovRef.current - targetFovRef.current) > 0.02) {
      currentFovRef.current = THREE.MathUtils.lerp(
        currentFovRef.current,
        targetFovRef.current,
        fovAlpha
      );
      persp.fov = currentFovRef.current;
      persp.updateProjectionMatrix();
    }

    // Smooth walking or preset glide
    const posAlpha = 1 - Math.exp(-4.5 * delta);
    if (isGlidingPoseRef.current || isWalkingFloorRef.current) {
      currentPosRef.current.lerp(goalPosRef.current, posAlpha);
      clampWalkPosition(currentPosRef.current);

      const posDone = currentPosRef.current.distanceTo(goalPosRef.current) < 0.025;
      const angleDone =
        Math.abs(currentYawRef.current - targetYawRef.current) < 0.01 &&
        Math.abs(currentPitchRef.current - targetPitchRef.current) < 0.01;
      if (posDone && (isWalkingFloorRef.current || angleDone)) {
        isGlidingPoseRef.current = false;
        isWalkingFloorRef.current = false;
      }
    } else if (pressedKeysRef.current.size > 0) {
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
        currentPosRef.current.add(move);
        clampWalkPosition(currentPosRef.current);
      }
    }

    camera.position.copy(currentPosRef.current);
    camera.rotation.set(currentPitchRef.current, currentYawRef.current, 0, 'YXZ');
  });

  return null;
}
