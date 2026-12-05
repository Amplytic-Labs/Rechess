import { create } from "zustand";

import type { ErrorCode } from "@/types/protocol";

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

export interface ConnectionError {
  code: ErrorCode;
  message: string;
}

export interface ConnectionStoreState {
  status: ConnectionStatus;
  attempts: number;
  lastError: ConnectionError | null;
  setStatus: (status: ConnectionStatus) => void;
  incrementAttempts: () => void;
  resetAttempts: () => void;
  setError: (error: ConnectionError | null) => void;
  reset: () => void;
}

export const useConnectionStore = create<ConnectionStoreState>((set) => ({
  status: "disconnected",
  attempts: 0,
  lastError: null,
  setStatus: (status) => set({ status }),
  incrementAttempts: () => set((s) => ({ attempts: s.attempts + 1 })),
  resetAttempts: () => set({ attempts: 0 }),
  setError: (lastError) => set({ lastError }),
  reset: () => set({ status: "disconnected", attempts: 0, lastError: null }),
}));
