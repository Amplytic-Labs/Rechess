"use client";

import { useGameStore } from "@/store/game-store";

export function useGameState() {
  const snapshot = useGameStore((s) => s.snapshot);
  const revision = useGameStore((s) => s.revision);
  const pending = useGameStore((s) => s.pending);
  const lastError = useGameStore((s) => s.lastError);
  const clearError = useGameStore((s) => s.clearError);

  return { snapshot, revision, pending, lastError, clearError };
}
