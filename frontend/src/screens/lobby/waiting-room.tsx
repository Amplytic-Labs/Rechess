"use client";

import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import type { PlayerPublic } from "@/types/protocol";

export interface WaitingRoomProps {
  roomCode: string;
  players: PlayerPublic[];
  onLeave: () => void;
}

export function WaitingRoom({ roomCode, players, onLeave }: WaitingRoomProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md space-y-5 p-6">
        <div className="space-y-1 text-center">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Waiting Room
          </p>
          <h1 className="text-2xl font-bold tracking-widest text-foreground">
            {roomCode}
          </h1>
          <p className="text-sm text-muted-foreground">
            Share this room code with your opponent to start the match.
          </p>
        </div>

        <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3">
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between text-sm"
            >
              <span className="font-medium text-foreground">{p.nickname}</span>
              <span className="rounded bg-surface px-2 py-0.5 text-xs capitalize text-muted-foreground">
                {p.color}
              </span>
            </div>
          ))}
          {players.length < 2 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-3 w-3 animate-spin rounded-full border-2 border-border border-t-primary"
              />
              <span>Waiting for opponent to join…</span>
            </div>
          )}
        </div>

        <Button variant="secondary" className="w-full" onClick={onLeave}>
          Leave Room
        </Button>
      </Card>
    </main>
  );
}
