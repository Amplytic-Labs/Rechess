"use client";

import { useEffect, useRef } from "react";

export type ToastVariant = "info" | "success" | "error";

export interface ToastProps {
  open: boolean;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  onDismiss: () => void;
  className?: string;
}

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: "border-border bg-surface text-foreground",
  success: "border-success bg-surface text-success",
  error: "border-destructive bg-surface text-destructive",
};

/**
 * Transient non-blocking status notification with automatic dismissal and
 * polite/assertive live-region announcement.
 */
export function Toast({
  open,
  message,
  variant = "info",
  durationMs = 3500,
  onDismiss,
  className = "",
}: ToastProps) {
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!open || durationMs <= 0) return;

    const timer = setTimeout(() => {
      onDismissRef.current();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [open, durationMs, message]);

  if (!open) return null;

  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-md sm:left-auto sm:right-4 sm:translate-x-0 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Dismiss
      </button>
    </div>
  );
}
