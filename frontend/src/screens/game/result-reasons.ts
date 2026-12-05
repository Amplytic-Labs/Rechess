import type { GameResult, GameResultReason, PlayerColor } from "@/types/protocol";

export interface ResultCopy {
  headline: string;
  reasonText: string;
  tone: "win" | "loss" | "draw";
}

const DRAW_REASON_TEXT: Record<
  Exclude<GameResultReason, "checkmate" | "resignation">,
  string
> = {
  stalemate: "Stalemate — no legal moves and no check.",
  draw_agreed: "Draw agreed by both players.",
  insufficient_material: "Neither side has enough material to force checkmate.",
  threefold_repetition: "The same position occurred three times.",
  fifty_move_rule: "Fifty moves passed with no capture or pawn move.",
};

export function getResultCopy(
  result: GameResult,
  yourColor: PlayerColor | null,
): ResultCopy {
  if (result.winner === null) {
    const reasonText =
      result.reason === "checkmate" || result.reason === "resignation"
        ? "Game drawn."
        : DRAW_REASON_TEXT[result.reason];
    return {
      headline: "Draw",
      reasonText,
      tone: "draw",
    };
  }

  const didWin = yourColor !== null && result.winner === yourColor;
  const headline =
    yourColor === null
      ? `${result.winner === "white" ? "White" : "Black"} wins`
      : didWin
        ? "You win"
        : "You lose";

  const tone: ResultCopy["tone"] =
    yourColor === null ? "draw" : didWin ? "win" : "loss";

  let reasonText: string;
  switch (result.reason) {
    case "checkmate":
      reasonText = didWin
        ? "Checkmate — your opponent has no legal moves."
        : "Checkmate — you have no legal moves.";
      break;
    case "resignation":
      reasonText = didWin ? "Your opponent resigned." : "You resigned.";
      break;
    default:
      reasonText = DRAW_REASON_TEXT[result.reason];
      break;
  }

  return { headline, reasonText, tone };
}
