import type { HTMLAttributes, PropsWithChildren } from "react";

export type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

/**
 * Shared surface container primitive. Renders a token-themed card panel with
 * consistent border, radius, and padding; layout is controlled via `className`
 * and `children`.
 */
export function Card({
  className = "",
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface p-6 text-foreground shadow-sm ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
