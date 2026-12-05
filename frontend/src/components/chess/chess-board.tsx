"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";

import type { GameSnapshot, PlayerColor, Promotion } from "@/types/protocol";

import { fenToPieces, findKingSquare } from "./fen";
import { getLegalTargetsForSquare, isPromotionMove } from "./move-targets";
import { PromotionChooser } from "./promotion-chooser";

const ChessScene = dynamic(
  () => import("@/screens/game/3d/ChessScene").then((m) => m.ChessScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-muted text-muted-foreground">
        <span
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary"
        />
        <span className="text-sm font-medium">Loading 3D chess studio…</span>
      </div>
    ),
  },
);

/**
 * Exactly the `game.move` payload from `src/types/protocol.ts` minus
 * `expected_revision` — F3's store owns the revision and the envelope.
 */
export interface BoardMove {
  from: string;
  to: string;
  promotion: Promotion | null;
}

export interface ChessBoardProps {
  /** The whole authoritative snapshot — F4 passes it from F3's store. */
  snapshot: GameSnapshot;
  /** Which color sits at the bottom = the LOCAL player's color. */
  orientation: PlayerColor;
  /** Kill-switch for pending / disconnected / finished states. */
  disabled?: boolean;
  /** Submit an attempted move. The board never applies it locally. */
  onMoveSubmit: (move: BoardMove) => void;
}

export function ChessBoard({
  snapshot,
  orientation,
  disabled = false,
  onMoveSubmit,
}: ChessBoardProps) {
  const [selection, setSelection] = useState<{
    fen: string;
    square: string | null;
  }>({ fen: snapshot.fen, square: null });

  const [pendingPromo, setPendingPromo] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const selectedSquare =
    !disabled && selection.fen === snapshot.fen ? selection.square : null;

  const pieces = useMemo(() => fenToPieces(snapshot.fen), [snapshot.fen]);

  const legalTargets = useMemo(
    () => getLegalTargetsForSquare(snapshot.legal_moves, selectedSquare),
    [snapshot.legal_moves, selectedSquare],
  );

  const legalTargetSquares = useMemo(
    () => new Set(legalTargets.keys()),
    [legalTargets],
  );

  const checkSquare = useMemo(() => {
    if (snapshot.game_status !== "check") return null;
    return findKingSquare(pieces, snapshot.turn);
  }, [pieces, snapshot.game_status, snapshot.turn]);

  const isBoardInteractive =
    !disabled &&
    snapshot.result === null &&
    snapshot.turn === orientation;

  const handleSquareClick = useCallback(
    (square: string) => {
      if (!isBoardInteractive) return;

      // If a piece is already selected and clicked square is a legal target
      if (selectedSquare && legalTargets.has(square)) {
        if (isPromotionMove(snapshot.legal_moves, selectedSquare, square)) {
          setPendingPromo({ from: selectedSquare, to: square });
          return;
        }
        setSelection({ fen: snapshot.fen, square: null });
        onMoveSubmit({ from: selectedSquare, to: square, promotion: null });
        return;
      }

      // Clicking the already-selected square deselects it
      if (selectedSquare === square) {
        setSelection({ fen: snapshot.fen, square: null });
        return;
      }

      // Otherwise, select if it's one of the local player's pieces
      const clickedPiece = pieces.get(square);
      if (clickedPiece && clickedPiece.color === orientation) {
        setSelection({ fen: snapshot.fen, square });
      } else {
        setSelection({ fen: snapshot.fen, square: null });
      }
    },
    [
      isBoardInteractive,
      selectedSquare,
      legalTargets,
      snapshot.legal_moves,
      snapshot.fen,
      pieces,
      orientation,
      onMoveSubmit,
    ],
  );

  const handlePromotionSelect = (promotion: Promotion) => {
    if (!pendingPromo) return;
    const { from, to } = pendingPromo;
    setPendingPromo(null);
    setSelection({ fen: snapshot.fen, square: null });
    onMoveSubmit({ from, to, promotion });
  };

  return (
    <div className="relative w-full">
      <ChessScene
        pieces={pieces}
        orientation={orientation}
        selectedSquare={selectedSquare}
        legalTargetSquares={legalTargetSquares}
        lastMoveFrom={snapshot.last_move?.from ?? null}
        lastMoveTo={snapshot.last_move?.to ?? null}
        checkSquare={checkSquare}
        disabled={!isBoardInteractive}
        onSquareClick={handleSquareClick}
      />

      <PromotionChooser
        open={pendingPromo !== null}
        color={orientation}
        onSelect={handlePromotionSelect}
        onCancel={() => setPendingPromo(null)}
      />
    </div>
  );
}
