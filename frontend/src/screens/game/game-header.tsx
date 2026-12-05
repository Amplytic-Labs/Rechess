"use client";

import { useState } from "react";

import { Button } from "@/components/common/button";
import { Dialog } from "@/components/common/dialog";
import type { ConnectionStatus } from "@/store/connection-store";
import type { GameStatus } from "@/types/protocol";

export interface GameHeaderProps {
  roomCode: string;
  gameStatus: GameStatus;
  connectionStatus: ConnectionStatus;
  isGameLive: boolean;
  isDemoMode?: boolean;
  onLeave: () => void;
}

const CONNECTION_LABELS: Record<ConnectionStatus, string> = {
  connected: "Connected",
  connecting: "Connecting…",
  reconnecting: "Reconnecting…",
  disconnected: "Offline",
};

const GAME_STATUS_LABELS: Record<GameStatus, string> = {
  in_progress: "In Progress",
  check: "Check",
  checkmate: "Checkmate",
  stalemate: "Stalemate",
  draw: "Draw",
  resigned: "Resigned",
};

export function GameHeader({
  roomCode,
  gameStatus,
  connectionStatus,
  isGameLive,
  isDemoMode = false,
  onLeave,
}: GameHeaderProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLeaveClick = () => {
    if (isGameLive && !isDemoMode) {
      setConfirmOpen(true);
    } else {
      onLeave();
    }
  };

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold tracking-tight text-foreground">
            Rechess
          </span>
          <span className="rounded-md border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-xs font-semibold tracking-wider text-foreground">
            {roomCode}
          </span>
          <span className="hidden rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-muted-foreground sm:inline-block">
            {GAME_STATUS_LABELS[gameStatus]}
          </span>
          {isDemoMode && (
            <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
              3D Preview
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                connectionStatus === "connected"
                  ? "bg-success"
                  : connectionStatus === "disconnected"
                    ? "bg-destructive"
                    : "bg-last-move"
              }`}
            />
            <span>
              {isDemoMode ? "Local Preview" : CONNECTION_LABELS[connectionStatus]}
            </span>
          </div>

          <Button variant="secondary" onClick={handleLeaveClick}>
            Leave
          </Button>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        title="Leave active game?"
        description="Your seat will remain reserved briefly, or leaving explicitly will exit the room."
        onClose={() => setConfirmOpen(false)}
      >
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Stay
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setConfirmOpen(false);
              onLeave();
            }}
          >
            Leave game
          </Button>
        </div>
      </Dialog>
    </header>
  );
}
