import type { PropsWithChildren } from "react";

export interface CardProps extends PropsWithChildren {
  className?: string;
}

export function Card({ className = "", children }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface p-4 text-foreground ${className}`}
    >
      {children}
    </div>
  );
}
