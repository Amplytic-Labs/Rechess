"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

import type { PieceType } from "@/components/chess/fen";
import type { PlayerColor } from "@/types/protocol";

import type { ChessMaterialSet } from "./ChessMaterials";
import {
  BOARD_SURFACE_Y,
  computeArcY,
  easeInOutCubic,
  squareToWorld,
} from "./PieceAnimation";

interface ChessPiece3DProps {
  square: string;
  type: PieceType;
  color: PlayerColor;
  geometry: THREE.BufferGeometry;
  materials: ChessMaterialSet;
  isSelected: boolean;
  reducedMotion: boolean;
  onSquareClick: (square: string) => void;
}

const MOVE_DURATION_SEC = 0.24;

export function ChessPiece3D({
  square,
  type,
  color,
  geometry,
  materials,
  isSelected,
  reducedMotion,
  onSquareClick,
}: ChessPiece3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = squareToWorld(square, BOARD_SURFACE_Y);

  const animRef = useRef<{
    from: THREE.Vector3;
    to: THREE.Vector3;
    progress: number;
    active: boolean;
  }>({
    from: new THREE.Vector3(...targetPos),
    to: new THREE.Vector3(...targetPos),
    progress: 1,
    active: false,
  });

  useEffect(() => {
    const nextVec = new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]);
    if (reducedMotion) {
      animRef.current.from.copy(nextVec);
      animRef.current.to.copy(nextVec);
      animRef.current.progress = 1;
      animRef.current.active = false;
      if (groupRef.current) {
        groupRef.current.position.copy(nextVec);
      }
      return;
    }

    if (!animRef.current.to.equals(nextVec)) {
      const currentPos = groupRef.current
        ? groupRef.current.position.clone()
        : animRef.current.to.clone();
      animRef.current.from.copy(currentPos);
      animRef.current.to.copy(nextVec);
      animRef.current.progress = 0;
      animRef.current.active = true;
    }
  }, [targetPos, reducedMotion]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const anim = animRef.current;
    const selectLift = isSelected ? 0.14 : 0;

    if (anim.active) {
      anim.progress = Math.min(1, anim.progress + delta / MOVE_DURATION_SEC);
      const t = easeInOutCubic(anim.progress);
      const x = THREE.MathUtils.lerp(anim.from.x, anim.to.x, t);
      const z = THREE.MathUtils.lerp(anim.from.z, anim.to.z, t);
      const y = computeArcY(t, BOARD_SURFACE_Y + selectLift, 0.35);
      group.position.set(x, y, z);
      if (anim.progress >= 1) {
        anim.active = false;
      }
    } else {
      const desiredY = BOARD_SURFACE_Y + selectLift;
      group.position.x = anim.to.x;
      group.position.z = anim.to.z;
      group.position.y = reducedMotion
        ? desiredY
        : THREE.MathUtils.lerp(group.position.y, desiredY, Math.min(1, delta * 14));
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSquareClick(square);
  };

  // Knights face toward the opponent
  const rotationY = type === "n" ? (color === "white" ? Math.PI : 0) : 0;
  const pieceMat = color === "white" ? materials.whitePiece : materials.blackPiece;
  const accentMat = color === "white" ? materials.whiteAccent : materials.blackAccent;

  return (
    <group
      ref={groupRef}
      position={targetPos}
      rotation={[0, rotationY, 0]}
      onClick={handleClick}
    >
      <mesh geometry={geometry} material={pieceMat} castShadow receiveShadow />
      {/* Subtle champagne/gold base collar ring */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} material={accentMat}>
        <ringGeometry args={[0.25, 0.285, 32]} />
      </mesh>
    </group>
  );
}
