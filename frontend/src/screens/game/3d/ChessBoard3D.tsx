"use client";

import { Text } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useMemo } from "react";

import { FILES, RANKS } from "@/components/chess/fen";
import { isLightSquare, squareToCoords } from "@/components/chess/orientation";
import type { PlayerColor } from "@/types/protocol";

import type { ChessMaterialSet } from "./ChessMaterials";
import { BOARD_SURFACE_Y, squareToWorld } from "./PieceAnimation";

interface ChessBoard3DProps {
  orientation: PlayerColor;
  selectedSquare: string | null;
  legalTargetSquares: Set<string>;
  occupiedSquares: Set<string>;
  lastMoveFrom: string | null;
  lastMoveTo: string | null;
  checkSquare: string | null;
  materials: ChessMaterialSet;
  onSquareClick: (square: string) => void;
}

const ALL_SQUARES: string[] = [];
for (const rank of RANKS) {
  for (const file of FILES) {
    ALL_SQUARES.push(`${file}${rank}`);
  }
}

export function ChessBoard3D({
  orientation,
  selectedSquare,
  legalTargetSquares,
  occupiedSquares,
  lastMoveFrom,
  lastMoveTo,
  checkSquare,
  materials,
  onSquareClick,
}: ChessBoard3DProps) {
  const squares = useMemo(
    () =>
      ALL_SQUARES.map((sq) => {
        const coords = squareToCoords(sq);
        const [x, , z] = squareToWorld(sq, BOARD_SURFACE_Y);
        return {
          square: sq,
          x,
          z,
          isLight: isLightSquare(sq),
          coords,
        };
      }),
    [],
  );

  const labelRotationX = -Math.PI / 2;
  const labelRotationZ = orientation === "black" ? Math.PI : 0;

  return (
    <group>
      {/* Charcoal plinth base underneath the board */}
      <mesh position={[0, -0.14, 0]} material={materials.charcoalBase} receiveShadow castShadow>
        <boxGeometry args={[9.45, 0.24, 9.45]} />
      </mesh>

      {/* Dark walnut outer frame */}
      <mesh position={[0, 0.04, 0]} material={materials.walnutFrame} receiveShadow castShadow>
        <boxGeometry args={[8.96, 0.24, 8.96]} />
      </mesh>

      {/* Brushed gold inlay trim */}
      <mesh position={[0, 0.165, 0]} material={materials.goldInlay} receiveShadow>
        <boxGeometry args={[8.16, 0.03, 8.16]} />
      </mesh>

      {/* Inner bed under the 64 beveled tiles */}
      <mesh position={[0, 0.145, 0]} material={materials.walnutFrame} receiveShadow>
        <boxGeometry args={[8.02, 0.06, 8.02]} />
      </mesh>

      {/* 64 beveled 3D squares */}
      {squares.map(({ square, x, z, isLight }) => {
        const isSelected = square === selectedSquare;
        const isLegalTarget = legalTargetSquares.has(square);
        const isOccupied = occupiedSquares.has(square);
        const isLastMove = square === lastMoveFrom || square === lastMoveTo;
        const isCheck = square === checkSquare;

        return (
          <group key={square} position={[x, 0, z]}>
            <mesh
              position={[0, BOARD_SURFACE_Y - 0.03, 0]}
              material={isLight ? materials.lightSquare : materials.darkSquare}
              receiveShadow
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSquareClick(square);
              }}
            >
              <boxGeometry args={[0.975, 0.06, 0.975]} />
            </mesh>

            {/* Last-move translucent amber plate */}
            {isLastMove && !isSelected && !isCheck && (
              <mesh
                position={[0, BOARD_SURFACE_Y + 0.002, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={materials.lastMoveHighlight}
              >
                <planeGeometry args={[0.92, 0.92]} />
              </mesh>
            )}

            {/* Selected square highlight */}
            {isSelected && (
              <mesh
                position={[0, BOARD_SURFACE_Y + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={materials.selectedHighlight}
              >
                <planeGeometry args={[0.94, 0.94]} />
              </mesh>
            )}

            {/* Check alert ring */}
            {isCheck && (
              <mesh
                position={[0, BOARD_SURFACE_Y + 0.006, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={materials.checkHighlight}
              >
                <ringGeometry args={[0.31, 0.46, 32]} />
              </mesh>
            )}

            {/* Legal target indicator: dot for empty, ring for capture */}
            {isLegalTarget && !isOccupied && (
              <mesh
                position={[0, BOARD_SURFACE_Y + 0.005, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={materials.legalDot}
              >
                <circleGeometry args={[0.14, 24]} />
              </mesh>
            )}

            {isLegalTarget && isOccupied && (
              <mesh
                position={[0, BOARD_SURFACE_Y + 0.005, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={materials.captureRing}
              >
                <ringGeometry args={[0.34, 0.44, 32]} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* File labels (A-H) along front/back walnut rim */}
      {FILES.map((file, idx) => {
        const x = idx - 3.5;
        const zPos = orientation === "white" ? 4.24 : -4.24;
        return (
          <Text
            key={`file-${file}`}
            position={[x, 0.166, zPos]}
            rotation={[labelRotationX, 0, labelRotationZ]}
            fontSize={0.2}
            color="#c9a555"
            anchorX="center"
            anchorY="middle"
          >
            {file.toUpperCase()}
          </Text>
        );
      })}

      {/* Rank labels (1-8) along left/right walnut rim */}
      {RANKS.map((rank) => {
        const z = 3.5 - (rank - 1);
        const xPos = orientation === "white" ? -4.24 : 4.24;
        return (
          <Text
            key={`rank-${rank}`}
            position={[xPos, 0.166, z]}
            rotation={[labelRotationX, 0, labelRotationZ]}
            fontSize={0.2}
            color="#c9a555"
            anchorX="center"
            anchorY="middle"
          >
            {String(rank)}
          </Text>
        );
      })}
    </group>
  );
}
