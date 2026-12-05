import * as THREE from "three";

export interface ChessMaterialSet {
  whitePiece: THREE.MeshPhysicalMaterial;
  blackPiece: THREE.MeshPhysicalMaterial;
  whiteAccent: THREE.MeshStandardMaterial;
  blackAccent: THREE.MeshStandardMaterial;
  lightSquare: THREE.MeshStandardMaterial;
  darkSquare: THREE.MeshStandardMaterial;
  walnutFrame: THREE.MeshStandardMaterial;
  goldInlay: THREE.MeshStandardMaterial;
  charcoalBase: THREE.MeshStandardMaterial;
  selectedHighlight: THREE.MeshBasicMaterial;
  lastMoveHighlight: THREE.MeshBasicMaterial;
  legalDot: THREE.MeshBasicMaterial;
  captureRing: THREE.MeshBasicMaterial;
  checkHighlight: THREE.MeshBasicMaterial;
  dispose: () => void;
}

/**
 * Creates the Hybrid Luxury 3D Chess material palette:
 * - White pieces: warm ivory / polished ceramic + champagne gold collar
 * - Black pieces: deep obsidian / dark graphite + subtle metallic gold collar
 * - Board: dark walnut frame, charcoal plinth, brushed gold inlay, maple & walnut squares
 */
export function createChessMaterialSet(): ChessMaterialSet {
  const whitePiece = new THREE.MeshPhysicalMaterial({
    color: 0xf4efe6,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    reflectivity: 0.65,
  });

  const blackPiece = new THREE.MeshPhysicalMaterial({
    color: 0x1d1f24,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.52,
    clearcoatRoughness: 0.18,
    reflectivity: 0.7,
  });

  const whiteAccent = new THREE.MeshStandardMaterial({
    color: 0xd6b778,
    roughness: 0.28,
    metalness: 0.8,
  });

  const blackAccent = new THREE.MeshStandardMaterial({
    color: 0xc8a24b,
    roughness: 0.24,
    metalness: 0.86,
  });

  const lightSquare = new THREE.MeshStandardMaterial({
    color: 0xe6dccb,
    roughness: 0.36,
    metalness: 0.02,
  });

  const darkSquare = new THREE.MeshStandardMaterial({
    color: 0x3b2a20,
    roughness: 0.42,
    metalness: 0.04,
  });

  const walnutFrame = new THREE.MeshStandardMaterial({
    color: 0x241811,
    roughness: 0.46,
    metalness: 0.05,
  });

  const goldInlay = new THREE.MeshStandardMaterial({
    color: 0xc9a555,
    roughness: 0.25,
    metalness: 0.88,
  });

  const charcoalBase = new THREE.MeshStandardMaterial({
    color: 0x131418,
    roughness: 0.65,
    metalness: 0.14,
  });

  const selectedHighlight = new THREE.MeshBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.55,
  });

  const lastMoveHighlight = new THREE.MeshBasicMaterial({
    color: 0xf5c542,
    transparent: true,
    opacity: 0.34,
  });

  const legalDot = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.78,
  });

  const captureRing = new THREE.MeshBasicMaterial({
    color: 0xf87171,
    transparent: true,
    opacity: 0.8,
  });

  const checkHighlight = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.72,
  });

  const all: THREE.Material[] = [
    whitePiece,
    blackPiece,
    whiteAccent,
    blackAccent,
    lightSquare,
    darkSquare,
    walnutFrame,
    goldInlay,
    charcoalBase,
    selectedHighlight,
    lastMoveHighlight,
    legalDot,
    captureRing,
    checkHighlight,
  ];

  return {
    whitePiece,
    blackPiece,
    whiteAccent,
    blackAccent,
    lightSquare,
    darkSquare,
    walnutFrame,
    goldInlay,
    charcoalBase,
    selectedHighlight,
    lastMoveHighlight,
    legalDot,
    captureRing,
    checkHighlight,
    dispose: () => {
      for (const mat of all) {
        mat.dispose();
      }
    },
  };
}
