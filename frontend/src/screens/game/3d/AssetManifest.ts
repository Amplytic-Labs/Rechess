import type { PieceType } from "@/components/chess/fen";
import type { PlayerColor } from "@/types/protocol";

export interface ChessAssetManifest {
  name: string;
  sourceUrl: string;
  author: string;
  license: string;
  attributionRequirement: string;
  fileFormat: string;
  modelUrl: string;
  nodes: Record<PlayerColor, Record<PieceType, string>>;
  targetHeights: Record<PieceType, number>;
}

export const CHESS_ASSET_MANIFEST: ChessAssetManifest = {
  name: "Chess Set (Poly Haven 1k glTF)",
  sourceUrl: "https://polyhaven.com/a/chess_set",
  author: "Riley Queen (Poly Haven)",
  license: "CC0 1.0 Universal (Public Domain)",
  attributionRequirement: "None required under CC0.",
  fileFormat: "glTF 2.0 (.gltf + .bin + 1k JPG PBR textures)",
  modelUrl: "/models/chess/polyhaven/chess_set_1k.gltf",
  nodes: {
    white: {
      k: "piece_king_white",
      q: "piece_queen_white",
      r: "piece_rook_white_01",
      b: "piece_bishop_white_01",
      n: "piece_knight_white_01",
      p: "piece_pawn_white_01",
    },
    black: {
      k: "piece_king_black",
      q: "piece_queen_black",
      r: "piece_rook_black_01",
      b: "piece_bishop_black_01",
      n: "piece_knight_black_01",
      p: "piece_pawn_black_01",
    },
  },
  targetHeights: {
    k: 0.94,
    q: 0.86,
    b: 0.74,
    n: 0.68,
    r: 0.62,
    p: 0.52,
  },
};
