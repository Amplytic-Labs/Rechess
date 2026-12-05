"use client";

import type { GameStatus, PlayerColor } from "@/types/protocol";

export interface TurnIndicatorProps {
  turn: PlayerColor;
  yourColor: PlayerColor | null;
  gameStatus: GameStatus;
  pending: boolean;
}

export function TurnIndicator({
  turn,
  yourColor,
  gameStatus,
  pending,
}: TurnIndicatorProps) {
  const isYourTurn = yourColor !== null && turn === yourColor;
  const isCheck = gameStatus === "check";

  let label: string;
  if (pending) {
    label = "Sending move…";
  } else if (isCheck) {
    label = isYourTurn ? "Check! Your move" : "Check! Waiting for opponent…";
  } else {
    label = isYourTurn ? "Your move" : "Waiting for opponent…";
  }

  return (
    <div
      aria-live="polite"
      className={`flex items-center justify-between rounded-lg border px-3.5 py-2 text-sm font-medium ${
        isCheck
          ? "border-destructive/50 bg-destructive/10 text-destructive"
          : isYourTurn
            ? "border-primary/40 bg-primary/10 text-foreground"
            : "border-border bg-surface text-muted-foreground"
      }`}
    >
      <span>{label}</span>
      {pending && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-primary"
        />
      )}
    </div>
  );
}
