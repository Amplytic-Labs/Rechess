"use client";

import type { PropsWithChildren } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "outline";

export interface ButtonProps extends PropsWithChildren {
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  onClick?: () => void;
  "aria-label"?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground border-transparent hover:opacity-90",
  secondary:
    "bg-surface text-foreground border-border hover:bg-surface-muted",
  danger:
    "bg-destructive text-destructive-foreground border-transparent hover:opacity-90",
  outline:
    "bg-transparent text-destructive border-destructive hover:bg-destructive/10",
};

export function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  onClick,
  "aria-label": ariaLabel,
  children,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
