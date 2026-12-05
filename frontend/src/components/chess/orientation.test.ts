import { describe, expect, it } from "vitest";

import { getOrderedSquares, isLightSquare, squareToCoords } from "./orientation";

describe("orientation", () => {
  it("orders squares from a8 to h1 for white", () => {
    const squares = getOrderedSquares("white");
    expect(squares).toHaveLength(64);
    expect(squares[0]).toBe("a8");
    expect(squares[63]).toBe("h1");
  });

  it("orders squares from h1 to a8 for black", () => {
    const squares = getOrderedSquares("black");
    expect(squares).toHaveLength(64);
    expect(squares[0]).toBe("h1");
    expect(squares[63]).toBe("a8");
  });

  it("computes light/dark square parity correctly", () => {
    expect(isLightSquare("a1")).toBe(false);
    expect(isLightSquare("h1")).toBe(true);
    expect(isLightSquare("a8")).toBe(true);
    expect(isLightSquare("h8")).toBe(false);
    expect(squareToCoords("e4")).toEqual({ file: 4, rank: 3 });
  });
});
