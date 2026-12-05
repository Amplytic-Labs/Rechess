"use client";

import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";
import { Component, Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import type { BoardPiece } from "@/components/chess/fen";
import type { PlayerColor } from "@/types/protocol";

import { BoardCamera } from "./BoardCamera";
import { ChessBoard3D } from "./ChessBoard3D";
import { ChessLighting } from "./ChessLighting";
import { createChessMaterialSet } from "./ChessMaterials";
import { ChessPiece3D } from "./ChessPiece3D";
import {
  type PieceGeometryMap,
  useChessPieceGeometries,
  useProceduralPieceGeometries,
} from "./PieceModelLoader";

export interface ChessSceneProps {
  pieces: Map<string, BoardPiece>;
  orientation: PlayerColor;
  selectedSquare: string | null;
  legalTargetSquares: Set<string>;
  lastMoveFrom: string | null;
  lastMoveTo: string | null;
  checkSquare: string | null;
  disabled?: boolean;
  onSquareClick: (square: string) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function PiecesLayer({
  pieces,
  geometries,
  selectedSquare,
  reducedMotion,
  onSquareClick,
}: {
  pieces: Map<string, BoardPiece>;
  geometries: PieceGeometryMap;
  selectedSquare: string | null;
  reducedMotion: boolean;
  onSquareClick: (square: string) => void;
}) {
  const materials = useMemo(() => createChessMaterialSet(), []);

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  const entries = useMemo(() => Array.from(pieces.entries()), [pieces]);

  return (
    <>
      {entries.map(([square, piece]) => (
        <ChessPiece3D
          key={`${piece.color}-${piece.type}-${square}`}
          square={square}
          type={piece.type}
          color={piece.color}
          geometry={geometries[piece.color][piece.type]}
          materials={materials}
          isSelected={square === selectedSquare}
          reducedMotion={reducedMotion}
          onSquareClick={onSquareClick}
        />
      ))}
    </>
  );
}

function GltfPieces({
  pieces,
  selectedSquare,
  reducedMotion,
  onSquareClick,
}: {
  pieces: Map<string, BoardPiece>;
  selectedSquare: string | null;
  reducedMotion: boolean;
  onSquareClick: (square: string) => void;
}) {
  const geometries = useChessPieceGeometries();
  return (
    <PiecesLayer
      pieces={pieces}
      geometries={geometries}
      selectedSquare={selectedSquare}
      reducedMotion={reducedMotion}
      onSquareClick={onSquareClick}
    />
  );
}

function ProceduralPieces({
  pieces,
  selectedSquare,
  reducedMotion,
  onSquareClick,
}: {
  pieces: Map<string, BoardPiece>;
  selectedSquare: string | null;
  reducedMotion: boolean;
  onSquareClick: (square: string) => void;
}) {
  const geometries = useProceduralPieceGeometries();
  return (
    <PiecesLayer
      pieces={pieces}
      geometries={geometries}
      selectedSquare={selectedSquare}
      reducedMotion={reducedMotion}
      onSquareClick={onSquareClick}
    />
  );
}

function BoardAndPieces({
  pieces,
  orientation,
  selectedSquare,
  legalTargetSquares,
  lastMoveFrom,
  lastMoveTo,
  checkSquare,
  highQuality,
  reducedMotion,
  resetKey,
  onSquareClick,
}: ChessSceneProps & {
  highQuality: boolean;
  reducedMotion: boolean;
  resetKey: number;
}) {
  const materials = useMemo(() => createChessMaterialSet(), []);
  const occupiedSquares = useMemo(() => new Set(pieces.keys()), [pieces]);

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  return (
    <>
      <ChessLighting highQuality={highQuality} />
      <BoardCamera
        orientation={orientation}
        resetKey={resetKey}
        reducedMotion={reducedMotion}
      />

      <ChessBoard3D
        orientation={orientation}
        selectedSquare={selectedSquare}
        legalTargetSquares={legalTargetSquares}
        occupiedSquares={occupiedSquares}
        lastMoveFrom={lastMoveFrom}
        lastMoveTo={lastMoveTo}
        checkSquare={checkSquare}
        materials={materials}
        onSquareClick={onSquareClick}
      />

      <ModelErrorBoundary
        fallback={
          <ProceduralPieces
            pieces={pieces}
            selectedSquare={selectedSquare}
            reducedMotion={reducedMotion}
            onSquareClick={onSquareClick}
          />
        }
      >
        <Suspense
          fallback={
            <ProceduralPieces
              pieces={pieces}
              selectedSquare={selectedSquare}
              reducedMotion={reducedMotion}
              onSquareClick={onSquareClick}
            />
          }
        >
          <GltfPieces
            pieces={pieces}
            selectedSquare={selectedSquare}
            reducedMotion={reducedMotion}
            onSquareClick={onSquareClick}
          />
        </Suspense>
      </ModelErrorBoundary>
    </>
  );
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function ChessScene({
  pieces,
  orientation,
  selectedSquare,
  legalTargetSquares,
  lastMoveFrom,
  lastMoveTo,
  checkSquare,
  disabled = false,
  onSquareClick,
}: ChessSceneProps) {
  const [highQuality, setHighQuality] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-surface-muted shadow-sm"
      aria-label="3D Chessboard"
    >
      <Canvas
        shadows
        dpr={highQuality ? [1, 2] : [1, 1.25]}
        camera={{ position: [0, 7.6, 6.8], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <BoardAndPieces
          pieces={pieces}
          orientation={orientation}
          selectedSquare={selectedSquare}
          legalTargetSquares={legalTargetSquares}
          lastMoveFrom={lastMoveFrom}
          lastMoveTo={lastMoveTo}
          checkSquare={checkSquare}
          disabled={disabled}
          highQuality={highQuality}
          reducedMotion={reducedMotion}
          resetKey={resetKey}
          onSquareClick={onSquareClick}
        />
      </Canvas>

      {/* Subtle 3D viewport controls */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="rounded-md border border-border bg-surface/85 px-2 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
          {disabled ? "Board locked" : "Drag to orbit · Scroll to zoom"}
        </span>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="rounded-md border border-border bg-surface/90 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Reset view
          </button>
          <button
            type="button"
            onClick={() => setHighQuality((q) => !q)}
            className="rounded-md border border-border bg-surface/90 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-pressed={!highQuality}
          >
            {highQuality ? "HQ 3D" : "Eco 3D"}
          </button>
        </div>
      </div>
    </div>
  );
}
