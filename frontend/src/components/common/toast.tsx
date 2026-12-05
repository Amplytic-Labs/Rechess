"use client";

import { useEffect } from "react";

export interface ToastProps {
  message: string | null;
  tone?: "info" | "error" | "success";
  onDismiss: () => void;
  durationMs?: number;
}

const TONE_CLASSES = {
  info: "border-border bg-surface text-foreground",
  error: "border-destructive bg-surface text-destructive",
  success: "border-success bg-surface text-success",
} as const;

export function Toast({
  message,
  tone = "info",
  onDismiss,
  durationMs = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-md ${TONE_CLASSES[tone]}`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="ml-auto text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        ✕
      </button>
    </div>
  );
}
