import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface CameraRigProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  transitionKey: number;
  isIntroActive: boolean;
  isModalOpen: boolean;
}

const ROOM_BOUNDS = {
  minX: -5.2,
  maxX: 5.2,
  minY: 0.9,
  maxY: 4.1,
  minZ: -4.2,
  maxZ: 4.2,
};

function clampInsideRoom(vec: THREE.Vector3) {
  vec.x = THREE.MathUtils.clamp(vec.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
  vec.y = THREE.MathUtils.clamp(vec.y, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY);
  vec.z = THREE.MathUtils.clamp(vec.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);
}

export function CameraRig({
  desiredPosition,
  desiredTarget,
  transitionKey,
  isIntroActive,
  isModalOpen,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const isLerpingRef = useRef(false);
  const targetPosRef = useRef(new THREE.Vector3(...desiredPosition));
  const targetLookRef = useRef(new THREE.Vector3(...desiredTarget));
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Set exact starting pose once on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    camera.position.set(desiredPosition[0], desiredPosition[1], desiredPosition[2]);
    if (controlsRef.current) {
      controlsRef.current.target.set(desiredTarget[0], desiredTarget[1], desiredTarget[2]);
      controlsRef.current.update();
    }
  }, [camera, desiredPosition, desiredTarget]);

  // Trigger smooth camera lerp whenever transitionKey changes
  useEffect(() => {
    targetPosRef.current.set(desiredPosition[0], desiredPosition[1], desiredPosition[2]);
    clampInsideRoom(targetPosRef.current);
    targetLookRef.current.set(desiredTarget[0], desiredTarget[1], desiredTarget[2]);
    isLerpingRef.current = true;
  }, [desiredPosition, desiredTarget, transitionKey]);

  // Track WASD and ArrowUp/ArrowDown for walking movement
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen || isIntroActive) return;
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown'
      ) {
        pressedKeysRef.current.add(code);
        isLerpingRef.current = false;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isIntroActive, isModalOpen]);

  useFrame(({ clock }, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isIntroActive) {
      const t = clock.getElapsedTime();
      camera.position.x = Math.sin(t * 0.18) * 1.1;
      camera.position.y = 1.78 + Math.sin(t * 0.25) * 0.06;
      camera.position.z = 3.55;
      controls.target.set(Math.sin(t * 0.18) * 0.35, 1.9, -4.4);
      controls.update();
      return;
    }

    if (isLerpingRef.current) {
      const alpha = 1 - Math.exp(-3.8 * delta);
      camera.position.lerp(targetPosRef.current, alpha);
      controls.target.lerp(targetLookRef.current, alpha);
      clampInsideRoom(camera.position);
      controls.update();

      if (
        camera.position.distanceTo(targetPosRef.current) < 0.03 &&
        controls.target.distanceTo(targetLookRef.current) < 0.03
      ) {
        isLerpingRef.current = false;
      }
      return;
    }

    // Keyboard walking (WASD + ArrowUp/ArrowDown)
    const keys = pressedKeysRef.current;
    if (keys.size > 0) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() > 0.0001) {
        forward.normalize();
      }
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      const move = new THREE.Vector3();

      if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(forward);
      if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(forward);
      if (keys.has('KeyD')) move.add(right);
      if (keys.has('KeyA')) move.sub(right);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(delta * 2.8);
        const prevPos = camera.position.clone();
        camera.position.add(move);
        clampInsideRoom(camera.position);
        const actualMove = camera.position.clone().sub(prevPos);
        controls.target.add(actualMove);
      }
    }

    clampInsideRoom(camera.position);
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.65}
      zoomSpeed={0.75}
      panSpeed={0.65}
      minDistance={0.6}
      maxDistance={9.5}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI - 0.2}
      enabled={!isIntroActive && !isModalOpen}
      onStart={() => {
        isLerpingRef.current = false;
      }}
    />
  );
}
