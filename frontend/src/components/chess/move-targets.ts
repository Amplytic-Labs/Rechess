import type { Promotion } from "@/types/protocol";

export interface LegalTarget {
  to: string;
  promotions: Promotion[];
}

/**
 * Extracts legal destination squares for `fromSquare` from the server-provided
 * `legal_moves` UCI strings (e.g. "e2e4", "e7e8q").
 */
export function getLegalTargetsForSquare(
  legalMoves: readonly string[],
  fromSquare: string | null,
): Map<string, LegalTarget> {
  const targets = new Map<string, LegalTarget>();
  if (!fromSquare) return targets;

  for (const uci of legalMoves) {
    if (uci.length < 4) continue;
    const from = uci.slice(0, 2);
    if (from !== fromSquare) continue;

    const to = uci.slice(2, 4);
    const promoChar = uci.length >= 5 ? (uci[4] as Promotion) : null;

    const existing = targets.get(to);
    if (existing) {
      if (promoChar && !existing.promotions.includes(promoChar)) {
        existing.promotions.push(promoChar);
      }
    } else {
      targets.set(to, {
        to,
        promotions: promoChar ? [promoChar] : [],
      });
    }
  }

  return targets;
}

/**
 * Returns true if any legal move from `fromSquare` to `toSquare` is a promotion.
 */
export function isPromotionMove(
  legalMoves: readonly string[],
  fromSquare: string,
  toSquare: string,
): boolean {
  const targets = getLegalTargetsForSquare(legalMoves, fromSquare);
  const target = targets.get(toSquare);
  return Boolean(target && target.promotions.length > 0);
}
