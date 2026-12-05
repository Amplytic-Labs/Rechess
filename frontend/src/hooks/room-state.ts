"use client";

import { useConnectionStore } from "@/store/connection-store";
import { useRoomStore } from "@/store/room-store";

export function useRoomState() {
  const roomCode = useRoomStore((s) => s.roomCode);
  const players = useRoomStore((s) => s.players);
  const status = useRoomStore((s) => s.status);
  const yourColor = useRoomStore((s) => s.yourColor);
  const playerId = useRoomStore((s) => s.playerId);
  const loading = useRoomStore((s) => s.loading);
  const error = useRoomStore((s) => s.error);
  const connection = useConnectionStore((s) => s.status);

  return {
    roomCode,
    players,
    status,
    yourColor,
    playerId,
    loading,
    error,
    connection,
  };
}
