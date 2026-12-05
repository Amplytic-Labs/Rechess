import type { PlayerColor } from "@/types/protocol";

import { FILES, RANKS } from "./fen";

/**
 * Returns the 64 squares in top-left to bottom-right display order for the given orientation.
 */
export function getOrderedSquares(orientation: PlayerColor): string[] {
  const ranks = orientation === "white" ? [...RANKS] : [...RANKS].reverse();
  const files = orientation === "white" ? [...FILES] : [...FILES].reverse();

  const squares: string[] = [];
  for (const rank of ranks) {
    for (const file of files) {
      squares.push(`${file}${rank}`);
    }
  }
  return squares;
}

/**
 * Converts a square ("a1".."h8") into 0-based board coordinates (file 0..7, rank 0..7).
 */
export function squareToCoords(square: string): { file: number; rank: number } | null {
  if (square.length !== 2) return null;
  const file = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rankNum = Number(square[1]);
  if (file < 0 || !Number.isInteger(rankNum) || rankNum < 1 || rankNum > 8) {
    return null;
  }
  return { file, rank: rankNum - 1 };
}

/**
 * Returns true if the square is a light square ("a1" is dark, "h1" is light).
 */
export function isLightSquare(square: string): boolean {
  const coords = squareToCoords(square);
  if (!coords) return false;
  return (coords.file + coords.rank) % 2 === 1;
}
