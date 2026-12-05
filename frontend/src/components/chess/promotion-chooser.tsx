"use client";

import { Button } from "@/components/common/button";
import { Dialog } from "@/components/common/dialog";
import type { PlayerColor, Promotion } from "@/types/protocol";

export interface PromotionChooserProps {
  open: boolean;
  color: PlayerColor;
  onSelect: (promotion: Promotion) => void;
  onCancel: () => void;
}

const PROMOTION_OPTIONS: { value: Promotion; label: string; symbol: string }[] = [
  { value: "q", label: "Queen", symbol: "♕" },
  { value: "r", label: "Rook", symbol: "♖" },
  { value: "b", label: "Bishop", symbol: "♗" },
  { value: "n", label: "Knight", symbol: "♘" },
];

export function PromotionChooser({
  open,
  color,
  onSelect,
  onCancel,
}: PromotionChooserProps) {
  return (
    <Dialog
      open={open}
      title="Choose promotion piece"
      description={`Promote your ${color} pawn to continue.`}
      onClose={onCancel}
    >
      <div className="grid grid-cols-2 gap-3">
        {PROMOTION_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant={opt.value === "q" ? "primary" : "secondary"}
            onClick={() => onSelect(opt.value)}
            className="flex-col py-3"
          >
            <span className="text-xl" aria-hidden="true">
              {opt.symbol}
            </span>
            <span>{opt.label}</span>
          </Button>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Dialog>
  );
}
