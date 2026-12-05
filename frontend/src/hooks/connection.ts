"use client";

import { useConnectionStore } from "@/store/connection-store";

export function useConnection() {
  const status = useConnectionStore((s) => s.status);
  const attempts = useConnectionStore((s) => s.attempts);
  const lastError = useConnectionStore((s) => s.lastError);
  return { status, attempts, lastError };
}
