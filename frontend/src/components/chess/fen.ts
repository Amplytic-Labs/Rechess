import type { PlayerColor } from "@/types/protocol";

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export interface BoardPiece {
  type: PieceType;
  color: PlayerColor;
}

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const;

const PIECE_CHARS = new Set(["p", "n", "b", "r", "q", "k"]);

/**
 * Pure FEN piece-placement parser (field 0 only).
 * Board math only — never computes chess rules or legality.
 */
export function fenToPieces(fen: string): Map<string, BoardPiece> {
  const result = new Map<string, BoardPiece>();
  const placement = fen.trim().split(/\s+/)[0];
  if (!placement) return result;

  const ranks = placement.split("/");
  if (ranks.length !== 8) return result;

  for (let rankIdx = 0; rankIdx < 8; rankIdx += 1) {
    const rankStr = ranks[rankIdx] ?? "";
    const rankNumber = 8 - rankIdx;
    let fileIdx = 0;

    for (let i = 0; i < rankStr.length; i += 1) {
      const ch = rankStr[i] ?? "";
      if (ch >= "1" && ch <= "8") {
        fileIdx += Number(ch);
        continue;
      }

      const lower = ch.toLowerCase();
      if (!PIECE_CHARS.has(lower) || fileIdx >= 8) {
        return new Map();
      }

      const fileLetter = FILES[fileIdx];
      if (!fileLetter) return new Map();

      const color: PlayerColor = ch === ch.toUpperCase() ? "white" : "black";
      result.set(`${fileLetter}${rankNumber}`, {
        type: lower as PieceType,
        color,
      });
      fileIdx += 1;
    }

    if (fileIdx !== 8) {
      return new Map();
    }
  }

  return result;
}

/**
 * Finds the king square for the given side to move (used when `game_status === "check"`).
 */
export function findKingSquare(
  pieces: Map<string, BoardPiece>,
  color: PlayerColor,
): string | null {
  for (const [square, piece] of pieces.entries()) {
    if (piece.type === "k" && piece.color === color) {
      return square;
    }
  }
  return null;
}
