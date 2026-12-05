"use client";

import { useEffect, useMemo, useRef } from "react";

import { Card } from "@/components/common/card";

export interface MoveHistoryProps {
  moveHistory: readonly string[];
  revision: number;
}

interface MovePair {
  moveNumber: number;
  white: string;
  black: string | null;
}

export function MoveHistory({ moveHistory, revision }: MoveHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const pairs = useMemo<MovePair[]>(() => {
    const result: MovePair[] = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
      result.push({
        moveNumber: i / 2 + 1,
        white: moveHistory[i] ?? "",
        black: moveHistory[i + 1] ?? null,
      });
    }
    return result;
  }, [moveHistory]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [revision, moveHistory.length]);

  const totalMoves = moveHistory.length;

  return (
    <Card className="flex flex-col gap-2.5 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Move History</h2>
        <span className="text-xs text-muted-foreground">
          {totalMoves} {totalMoves === 1 ? "ply" : "plies"}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="max-h-52 overflow-y-auto rounded-lg border border-border bg-surface-muted p-2 lg:max-h-80"
      >
        {pairs.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No moves played yet.
          </p>
        ) : (
          <ol className="space-y-1 text-sm">
            {pairs.map((pair, idx) => {
              const isLastPair = idx === pairs.length - 1;
              const isWhiteLatest = isLastPair && pair.black === null;
              const isBlackLatest = isLastPair && pair.black !== null;

              return (
                <li
                  key={pair.moveNumber}
                  className="grid grid-cols-[2.25rem_1fr_1fr] items-center gap-1 rounded px-2 py-1 font-mono text-xs"
                >
                  <span className="text-muted-foreground">
                    {pair.moveNumber}.
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 ${
                      isWhiteLatest
                        ? "bg-primary/15 font-semibold text-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {pair.white}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 ${
                      isBlackLatest
                        ? "bg-primary/15 font-semibold text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {pair.black ?? ""}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </Card>
  );
}
