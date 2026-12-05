import { describe, expect, it } from "vitest";

import { getLegalTargetsForSquare, isPromotionMove } from "./move-targets";

describe("move-targets", () => {
  it("extracts legal targets and promotion choices for a square", () => {
    const targets = getLegalTargetsForSquare(
      ["e2e4", "e2e3", "e7e8q", "e7e8r", "e7e8b", "e7e8n"],
      "e2",
    );
    expect(Array.from(targets.keys())).toEqual(["e4", "e3"]);
    expect(targets.get("e4")?.promotions).toEqual([]);
  });

  it("detects promotion moves", () => {
    const moves = ["e7e8q", "e7e8r", "e7e8b", "e7e8n", "a2a3"];
    expect(isPromotionMove(moves, "e7", "e8")).toBe(true);
    expect(isPromotionMove(moves, "a2", "a3")).toBe(false);
  });
});
