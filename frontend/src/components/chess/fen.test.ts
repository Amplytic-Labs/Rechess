import { describe, expect, it } from "vitest";

import { fenToPieces, findKingSquare } from "./fen";

describe("fenToPieces", () => {
  it("parses the starting position into 32 pieces", () => {
    const pieces = fenToPieces(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    );
    expect(pieces.size).toBe(32);
    expect(pieces.get("e1")).toEqual({ type: "k", color: "white" });
    expect(pieces.get("d8")).toEqual({ type: "q", color: "black" });
    expect(pieces.get("e4")).toBeUndefined();
  });

  it("returns an empty map for malformed FEN", () => {
    expect(fenToPieces("invalid-fen").size).toBe(0);
    expect(fenToPieces("8/8/8").size).toBe(0);
  });

  it("finds the king square for check highlighting", () => {
    const pieces = fenToPieces(
      "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    );
    expect(findKingSquare(pieces, "white")).toBe("e1");
    expect(findKingSquare(pieces, "black")).toBe("e8");
  });
});
