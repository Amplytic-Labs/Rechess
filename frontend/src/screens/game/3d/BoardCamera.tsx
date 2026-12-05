"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import type { PlayerColor } from "@/types/protocol";

interface BoardCameraProps {
  orientation: PlayerColor;
  resetKey: number;
  reducedMotion: boolean;
}

const WHITE_CAM_POS = new THREE.Vector3(0, 7.6, 6.8);
const BLACK_CAM_POS = new THREE.Vector3(0, 7.6, -6.8);
const BOARD_TARGET = new THREE.Vector3(0, 0.15, 0);

export function BoardCamera({
  orientation,
  resetKey,
  reducedMotion,
}: BoardCameraProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const transitioningRef = useRef(false);
  const desiredPosRef = useRef(
    (orientation === "white" ? WHITE_CAM_POS : BLACK_CAM_POS).clone(),
  );

  useEffect(() => {
    const next = orientation === "white" ? WHITE_CAM_POS : BLACK_CAM_POS;
    desiredPosRef.current.copy(next);
    if (reducedMotion) {
      camera.position.copy(next);
      camera.lookAt(BOARD_TARGET);
      controlsRef.current?.update();
      transitioningRef.current = false;
    } else {
      transitioningRef.current = true;
    }
  }, [orientation, resetKey, reducedMotion, camera]);

  useFrame((_, delta) => {
    if (!transitioningRef.current) return;
    camera.position.lerp(desiredPosRef.current, Math.min(1, delta * 6));
    controlsRef.current?.target.lerp(BOARD_TARGET, Math.min(1, delta * 8));
    controlsRef.current?.update();
    if (camera.position.distanceTo(desiredPosRef.current) < 0.03) {
      camera.position.copy(desiredPosRef.current);
      transitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.15, 0]}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={6.2}
      maxDistance={15}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2.28}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
}
