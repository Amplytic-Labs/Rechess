"use client";

import { Button } from "@/components/common/button";

export interface DrawOfferBannerProps {
  visible: boolean;
  opponentNickname: string;
  disabled: boolean;
  onAcceptDraw: () => void;
}

export function DrawOfferBanner({
  visible,
  opponentNickname,
  disabled,
  onAcceptDraw,
}: DrawOfferBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5"
    >
      <p className="text-sm font-medium text-foreground">
        {opponentNickname} offered a draw. Keep playing to decline.
      </p>
      <Button variant="primary" disabled={disabled} onClick={onAcceptDraw}>
        Accept Draw
      </Button>
    </div>
  );
}
