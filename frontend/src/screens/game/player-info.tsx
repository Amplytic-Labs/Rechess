"use client";

import type { PlayerColor, PlayerPublic } from "@/types/protocol";

export interface PlayerInfoProps {
  player: PlayerPublic | undefined;
  fallbackColor: PlayerColor;
  isYou: boolean;
  isActiveTurn: boolean;
  pending?: boolean;
}

export function PlayerInfo({
  player,
  fallbackColor,
  isYou,
  isActiveTurn,
  pending = false,
}: PlayerInfoProps) {
  const color = player?.color ?? fallbackColor;
  const nickname = player?.nickname ?? (isYou ? "You" : "Opponent");
  const connected = player?.connected ?? false;

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 transition-colors ${
        isActiveTurn
          ? "border-primary bg-surface"
          : "border-border bg-surface/70"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-label={connected ? "Online" : "Offline"}
          title={connected ? "Online" : "Offline"}
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            connected ? "bg-success" : "bg-destructive"
          }`}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-foreground">
              {nickname}
            </span>
            {isYou && (
              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-xs font-medium text-primary">
                You
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {pending && isYou && (
          <span
            aria-label="Sending move"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border border-t-primary"
          />
        )}
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium capitalize text-foreground">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full border border-border ${
              color === "white" ? "bg-piece-white" : "bg-piece-black"
            }`}
          />
          {color}
        </span>
      </div>
    </div>
  );
}
