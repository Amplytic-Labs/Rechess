"use client";

import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import type { GameResult, PlayerColor } from "@/types/protocol";

import { getResultCopy } from "./result-reasons";

export interface GameResultModalProps {
  result: GameResult;
  yourColor: PlayerColor | null;
  rematchVoted: boolean;
  pending: boolean;
  onRematch: () => void;
  onLeave: () => void;
}

export function GameResultModal({
  result,
  yourColor,
  rematchVoted,
  pending,
  onRematch,
  onLeave,
}: GameResultModalProps) {
  const { headline, reasonText, tone } = getResultCopy(result, yourColor);

  return (
    <Card
      className="space-y-3 border-primary/40 bg-surface p-4"
      aria-live="polite"
    >
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Game Over
        </p>
        <h2
          className={`text-xl font-bold ${
            tone === "win"
              ? "text-success"
              : tone === "loss"
                ? "text-foreground"
                : "text-muted-foreground"
          }`}
        >
          {headline}
        </h2>
        <p className="text-sm text-muted-foreground">{reasonText}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {rematchVoted ? (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-primary"
            />
            <span>Waiting for opponent…</span>
          </div>
        ) : (
          <Button variant="primary" disabled={pending} onClick={onRematch}>
            Rematch
          </Button>
        )}
        <Button variant="secondary" onClick={onLeave}>
          Back to Menu
        </Button>
      </div>
    </Card>
  );
}
