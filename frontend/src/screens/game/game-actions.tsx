"use client";

import { useState } from "react";

import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import { Dialog } from "@/components/common/dialog";
import type { GameResult, PlayerColor, RoomStatus } from "@/types/protocol";

export interface GameActionsProps {
  roomStatus: RoomStatus;
  result: GameResult | null;
  drawOffer: PlayerColor | null;
  yourColor: PlayerColor | null;
  pending: boolean;
  disabled: boolean;
  rematchVoted: boolean;
  onOfferDraw: () => void;
  onAcceptDraw: () => void;
  onResign: () => void;
  onRematch: () => void;
  onLeave: () => void;
}

export function GameActions({
  roomStatus,
  result,
  drawOffer,
  yourColor,
  pending,
  disabled,
  rematchVoted,
  onOfferDraw,
  onAcceptDraw,
  onResign,
  onRematch,
  onLeave,
}: GameActionsProps) {
  const [resignOpen, setResignOpen] = useState(false);

  const isGameActive = roomStatus === "active" && result === null;
  const isFinished = result !== null || roomStatus === "finished";
  const youOfferedDraw =
    yourColor !== null && drawOffer === yourColor;
  const opponentOfferedDraw =
    yourColor !== null && drawOffer !== null && drawOffer !== yourColor;

  return (
    <Card className="space-y-3 p-4">
      <h2 className="text-sm font-semibold text-foreground">Game Controls</h2>

      {isGameActive && (
        <div className="flex flex-col gap-2">
          {opponentOfferedDraw ? (
            <Button
              variant="primary"
              disabled={disabled || pending}
              onClick={onAcceptDraw}
            >
              Accept Draw
            </Button>
          ) : youOfferedDraw ? (
            <div className="rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-center text-xs font-medium text-muted-foreground">
              Draw offered — waiting for opponent…
            </div>
          ) : (
            <Button
              variant="secondary"
              disabled={disabled || pending}
              onClick={onOfferDraw}
            >
              Offer Draw
            </Button>
          )}

          <Button
            variant="outline"
            disabled={disabled || pending}
            onClick={() => setResignOpen(true)}
          >
            Resign
          </Button>
        </div>
      )}

      {isFinished && (
        <div className="flex flex-col gap-2">
          {rematchVoted ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-xs font-medium text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-primary"
              />
              <span>Waiting for opponent to accept rematch…</span>
            </div>
          ) : (
            <Button
              variant="primary"
              disabled={disabled || pending}
              onClick={onRematch}
            >
              Rematch
            </Button>
          )}

          <Button variant="secondary" onClick={onLeave}>
            Back to Menu
          </Button>
        </div>
      )}

      <Dialog
        open={resignOpen}
        title="Resign this game?"
        description="Resigning immediately ends the match and awards the win to your opponent."
        onClose={() => setResignOpen(false)}
      >
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setResignOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setResignOpen(false);
              onResign();
            }}
          >
            Confirm Resign
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}
