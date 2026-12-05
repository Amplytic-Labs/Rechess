"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

import type { PieceType } from "@/components/chess/fen";
import type { PlayerColor } from "@/types/protocol";

import { CHESS_ASSET_MANIFEST } from "./AssetManifest";

export type PieceGeometryMap = Record<PlayerColor, Record<PieceType, THREE.BufferGeometry>>;

const PIECE_TYPES: PieceType[] = ["p", "r", "n", "b", "q", "k"];

/**
 * Normalizes a BufferGeometry so its base sits at y=0, its X/Z center is (0, 0),
 * and its total height matches `targetHeight`.
 */
function normalizePieceGeometry(
  source: THREE.BufferGeometry,
  targetHeight: number,
): THREE.BufferGeometry {
  const geo = source.clone();
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return geo;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Center X/Z and place bottom at Y=0
  geo.translate(-center.x, -box.min.y, -center.z);

  const height = size.y > 0.0001 ? size.y : 1;
  const scale = targetHeight / height;
  geo.scale(scale, scale, scale);
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-detail procedural 3D fallback geometry (LatheGeometry + sculpted Knight)
 * used only if the external glTF model fails to load.
 */
export function createProceduralPieceGeometry(type: PieceType): THREE.BufferGeometry {
  const h = CHESS_ASSET_MANIFEST.targetHeights[type];
  const segments = 32;

  if (type === "n") {
    // Sculpted Staunton-inspired Knight silhouette extruded + beveled
    const shape = new THREE.Shape();
    shape.moveTo(-0.22, 0.08);
    shape.lineTo(0.22, 0.08);
    shape.lineTo(0.18, 0.24);
    shape.quadraticCurveTo(0.14, 0.42, 0.22, 0.56);
    shape.quadraticCurveTo(0.24, 0.66, 0.08, 0.72);
    shape.lineTo(0.02, 0.78);
    shape.lineTo(-0.04, 0.71);
    shape.quadraticCurveTo(-0.18, 0.68, -0.24, 0.54);
    shape.lineTo(-0.14, 0.46);
    shape.quadraticCurveTo(-0.04, 0.44, -0.02, 0.34);
    shape.quadraticCurveTo(-0.14, 0.24, -0.18, 0.08);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    extrude.translate(0, 0, -0.08);
    return normalizePieceGeometry(extrude, h);
  }

  const profiles: Record<Exclude<PieceType, "n">, [number, number][]> = {
    p: [
      [0, 0],
      [0.24, 0],
      [0.24, 0.05],
      [0.19, 0.08],
      [0.14, 0.14],
      [0.1, 0.32],
      [0.14, 0.36],
      [0.08, 0.4],
      [0.13, 0.46],
      [0.09, 0.52],
      [0, 0.54],
    ],
    r: [
      [0, 0],
      [0.27, 0],
      [0.27, 0.06],
      [0.22, 0.1],
      [0.16, 0.16],
      [0.14, 0.44],
      [0.21, 0.49],
      [0.21, 0.6],
      [0.15, 0.6],
      [0.15, 0.56],
      [0, 0.56],
    ],
    b: [
      [0, 0],
      [0.26, 0],
      [0.26, 0.06],
      [0.21, 0.1],
      [0.15, 0.18],
      [0.11, 0.44],
      [0.16, 0.5],
      [0.15, 0.6],
      [0.08, 0.7],
      [0.04, 0.74],
      [0, 0.76],
    ],
    q: [
      [0, 0],
      [0.28, 0],
      [0.28, 0.07],
      [0.23, 0.11],
      [0.16, 0.2],
      [0.12, 0.56],
      [0.19, 0.63],
      [0.17, 0.74],
      [0.21, 0.78],
      [0.09, 0.82],
      [0.05, 0.86],
      [0, 0.87],
    ],
    k: [
      [0, 0],
      [0.3, 0],
      [0.3, 0.07],
      [0.24, 0.12],
      [0.17, 0.22],
      [0.13, 0.6],
      [0.21, 0.68],
      [0.18, 0.78],
      [0.12, 0.82],
      [0.05, 0.86],
      [0.05, 0.94],
      [0, 0.95],
    ],
  };

  const pts = profiles[type].map(([x, y]) => new THREE.Vector2(x, y));
  const lathe = new THREE.LatheGeometry(pts, segments);
  return normalizePieceGeometry(lathe, h);
}

/**
 * Loads the Poly Haven CC0 chess_set_1k.gltf once and extracts normalized
 * BufferGeometries for all 12 piece variants (6 types x 2 colors).
 */
export function useChessPieceGeometries(): PieceGeometryMap {
  const gltf = useGLTF(CHESS_ASSET_MANIFEST.modelUrl);

  return useMemo(() => {
    const map = {
      white: {} as Record<PieceType, THREE.BufferGeometry>,
      black: {} as Record<PieceType, THREE.BufferGeometry>,
    };

    const colors: PlayerColor[] = ["white", "black"];
    for (const color of colors) {
      for (const type of PIECE_TYPES) {
        const nodeName = CHESS_ASSET_MANIFEST.nodes[color][type];
        const obj = gltf.scene.getObjectByName(nodeName);
        let foundGeometry: THREE.BufferGeometry | null = null;

        if (obj) {
          obj.traverse((child) => {
            if (!foundGeometry && child instanceof THREE.Mesh && child.geometry) {
              foundGeometry = child.geometry;
            }
          });
        }

        if (foundGeometry) {
          map[color][type] = normalizePieceGeometry(
            foundGeometry,
            CHESS_ASSET_MANIFEST.targetHeights[type],
          );
        } else {
          map[color][type] = createProceduralPieceGeometry(type);
        }
      }
    }

    return map;
  }, [gltf.scene]);
}

/**
 * Fallback geometry map when rendering without glTF (e.g. if glTF load fails).
 */
export function useProceduralPieceGeometries(): PieceGeometryMap {
  return useMemo(() => {
    const white = {} as Record<PieceType, THREE.BufferGeometry>;
    const black = {} as Record<PieceType, THREE.BufferGeometry>;
    for (const type of PIECE_TYPES) {
      const geo = createProceduralPieceGeometry(type);
      white[type] = geo;
      black[type] = geo;
    }
    return { white, black };
  }, []);
}

useGLTF.preload(CHESS_ASSET_MANIFEST.modelUrl);
