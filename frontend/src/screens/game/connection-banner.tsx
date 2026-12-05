"use client";

import type { ConnectionStatus } from "@/store/connection-store";

export interface ConnectionBannerProps {
  connectionStatus: ConnectionStatus;
  opponentConnected: boolean;
  opponentNickname: string;
  isGameLive: boolean;
  isDemoMode?: boolean;
}

export function ConnectionBanner({
  connectionStatus,
  opponentConnected,
  opponentNickname,
  isGameLive,
  isDemoMode = false,
}: ConnectionBannerProps) {
  if (isDemoMode) return null;

  return (
    <div className="space-y-2">
      {connectionStatus === "connecting" ||
      connectionStatus === "reconnecting" ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground"
        >
          <span
            aria-hidden="true"
            className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-border border-t-primary"
          />
          <span>
            {connectionStatus === "connecting"
              ? "Connecting to game server…"
              : "Connection lost — reconnecting…"}
          </span>
        </div>
      ) : connectionStatus === "disconnected" ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
        >
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-destructive" />
          <span>
            Disconnected from server. Moves are paused until connection is
            restored.
          </span>
        </div>
      ) : null}

      {isGameLive && !opponentConnected && connectionStatus === "connected" && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-sm text-muted-foreground"
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-destructive"
          />
          <span>
            {opponentNickname} disconnected — waiting for them to reconnect so
            the game can continue.
          </span>
        </div>
      )}
    </div>
  );
}
