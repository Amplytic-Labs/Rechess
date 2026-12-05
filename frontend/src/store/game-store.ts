import { create } from "zustand";

import type { ErrorCode, GameSnapshot, Promotion } from "@/types/protocol";

export interface PendingMove {
  from: string;
  to: string;
  promotion: Promotion | null;
}

export interface GameError {
  code: ErrorCode;
  message: string;
}

export interface GameStoreState {
  revision: number;
  snapshot: GameSnapshot | null;
  pending: PendingMove | null;
  lastError: GameError | null;
  setPending: (pending: PendingMove | null) => void;
  applySnapshot: (snapshot: GameSnapshot, revision: number) => void;
  replaceFromResume: (snapshot: GameSnapshot) => void;
  handleMoveRejected: (
    error: GameError,
    snapshot: GameSnapshot | null,
    revision?: number,
  ) => void;
  clearError: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  revision: -1,
  snapshot: null,
  pending: null,
  lastError: null,
  setPending: (pending) => set({ pending }),
  applySnapshot: (snapshot, revision) =>
    set((s) => {
      if (revision < s.revision) {
        return s;
      }
      return {
        revision,
        snapshot,
        pending: null,
        lastError: null,
      };
    }),
  replaceFromResume: (snapshot) =>
    set({
      revision: -1,
      snapshot,
      pending: null,
      lastError: null,
    }),
  handleMoveRejected: (error, snapshot, revision) =>
    set((s) => {
      const shouldUpdate =
        snapshot !== null &&
        typeof revision === "number" &&
        revision >= s.revision;
      return {
        pending: null,
        lastError: error,
        revision: shouldUpdate ? revision : s.revision,
        snapshot: shouldUpdate ? snapshot : s.snapshot,
      };
    }),
  clearError: () => set({ lastError: null }),
  reset: () =>
    set({
      revision: -1,
      snapshot: null,
      pending: null,
      lastError: null,
    }),
}));
