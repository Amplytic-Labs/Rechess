import { create } from "zustand";

import type {
  ErrorCode,
  PlayerColor,
  PlayerPublic,
  RoomPublicState,
  RoomStatus,
} from "@/types/protocol";

export interface RoomStoreState {
  roomCode: string | null;
  players: PlayerPublic[];
  status: RoomStatus | null;
  yourColor: PlayerColor | null;
  playerId: string | null;
  loading: boolean;
  error: ErrorCode | null;
  setRoomPublic: (
    room: RoomPublicState,
    playerId: string,
    color: PlayerColor,
  ) => void;
  syncFromSnapshot: (
    roomCode: string,
    status: RoomStatus,
    players: PlayerPublic[],
  ) => void;
  setIdentity: (playerId: string, color: PlayerColor) => void;
  updatePresence: (playerId: string, connected: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: ErrorCode | null) => void;
  reset: () => void;
}

export const useRoomStore = create<RoomStoreState>((set) => ({
  roomCode: null,
  players: [],
  status: null,
  yourColor: null,
  playerId: null,
  loading: false,
  error: null,
  setRoomPublic: (room, playerId, color) =>
    set({
      roomCode: room.room_code,
      players: room.players,
      status: room.status,
      playerId,
      yourColor: color,
      loading: false,
      error: null,
    }),
  syncFromSnapshot: (roomCode, status, players) =>
    set({
      roomCode,
      status,
      players,
      loading: false,
    }),
  setIdentity: (playerId, color) =>
    set({
      playerId,
      yourColor: color,
    }),
  updatePresence: (playerId, connected) =>
    set((s) => ({
      players: s.players.map((p) =>
        p.id === playerId ? { ...p, connected } : p,
      ),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),
  reset: () =>
    set({
      roomCode: null,
      players: [],
      status: null,
      yourColor: null,
      playerId: null,
      loading: false,
      error: null,
    }),
}));
