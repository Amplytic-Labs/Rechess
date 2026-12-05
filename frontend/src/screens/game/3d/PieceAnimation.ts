import { squareToCoords } from "@/components/chess/orientation";

export const BOARD_SURFACE_Y = 0.2;

/**
 * Maps an algebraic square ("a1".."h8") to 3D world coordinates centered at (0, y, 0).
 * White sits at +Z (ranks 1-2), Black sits at -Z (ranks 7-8).
 * File 'a' is -X, file 'h' is +X.
 */
export function squareToWorld(
  square: string,
  y = BOARD_SURFACE_Y,
): [number, number, number] {
  const coords = squareToCoords(square);
  if (!coords) return [0, y, 0];
  const x = coords.file - 3.5;
  const z = 3.5 - coords.rank;
  return [x, y, z];
}

/**
 * Smooth ease-in-out cubic curve for piece transitions.
 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Computes a parabolic lift arc between two world positions.
 */
export function computeArcY(t: number, baseHeight: number, peakLift: number): number {
  return baseHeight + Math.sin(t * Math.PI) * peakLift;
}
