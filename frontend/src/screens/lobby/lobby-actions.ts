"use client";

import { useCallback, useRef, useState } from "react";

import type {
  ErrorCode,
  PlayerColor,
  PlayerPublic,
  RoomStatus,
} from "@/types/protocol";
import {
  sampleRoom,
  sampleRoomCreatedEvent,
} from "@/types/protocol.fixtures";

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

export interface LobbyConnectionState {
  status: ConnectionStatus;
  attempts: number;
  lastError: ErrorCode | null;
}

export interface LobbyRoomState {
  roomCode: string | null;
  players: PlayerPublic[];
  status: RoomStatus | null;
  yourColor: PlayerColor | null;
  connection: ConnectionStatus;
}

/**
 * Non-secret result returned to lobby screens after `createRoom` or `joinRoom`
 * resolves. `player_token` remains strictly inside F3's storage module.
 */
export interface LobbyActionResult {
  roomCode: string;
  yourColor: PlayerColor;
}

export class LobbyActionError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.name = "LobbyActionError";
    this.code = code;
  }
}

export interface LobbyActions {
  createRoom: (nickname: string) => Promise<LobbyActionResult>;
  joinRoom: (roomCode: string, nickname: string) => Promise<LobbyActionResult>;
  leaveRoom: () => Promise<void>;
  loading: boolean;
  error: ErrorCode | null;
  clearError: () => void;
}

function getMockCreatedRoom(): LobbyActionResult {
  // Note: `sampleRoomCreatedEvent` uses `"TESTCODE1"` (9 chars) as a shared
  // test fixture while B2 generates 8-char codes in production. Because the
  // server owns room-code generation on create, we forward the fixture code
  // uppercased without weakening client join-code validation.
  if (sampleRoomCreatedEvent.type === "room.created") {
    return {
      roomCode: sampleRoomCreatedEvent.payload.room_code.toUpperCase(),
      yourColor: sampleRoomCreatedEvent.payload.color,
    };
  }

  return {
    roomCode: "TESTCODE1",
    yourColor: "white",
  };
}

/**
 * Local seam matching F3's frozen `useRoomActions()` contract.
 * Replace the body with F3's `@/hooks/...` once F3 lands; screen code stays
 * unchanged.
 */
export function useLobbyActions(): LobbyActions {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);
  const inFlightRef = useRef(false);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createRoom = useCallback(
    async (_nickname: string): Promise<LobbyActionResult> => {
      void _nickname;
      if (inFlightRef.current) {
        throw new LobbyActionError("RATE_LIMITED");
      }

      inFlightRef.current = true;
      setLoading(true);
      setError(null);

      try {
        await new Promise((resolve) => setTimeout(resolve, 120));
        return getMockCreatedRoom();
      } catch (err) {
        const code =
          err instanceof LobbyActionError ? err.code : "INTERNAL";
        setError(code);
        throw new LobbyActionError(code);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [],
  );

  const joinRoom = useCallback(
    async (roomCode: string, _nickname: string): Promise<LobbyActionResult> => {
      void _nickname;
      if (inFlightRef.current) {
        throw new LobbyActionError("RATE_LIMITED");
      }

      inFlightRef.current = true;
      setLoading(true);
      setError(null);

      try {
        await new Promise((resolve) => setTimeout(resolve, 120));
        return {
          roomCode: roomCode.trim().toUpperCase(),
          yourColor: "black",
        };
      } catch (err) {
        const code =
          err instanceof LobbyActionError ? err.code : "INTERNAL";
        setError(code);
        throw new LobbyActionError(code);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [],
  );

  const leaveRoom = useCallback(async (): Promise<void> => {
    if (inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 120));
    } catch (err) {
      const code =
        err instanceof LobbyActionError ? err.code : "INTERNAL";
      setError(code);
      throw new LobbyActionError(code);
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  return {
    createRoom,
    joinRoom,
    leaveRoom,
    loading,
    error,
    clearError,
  };
}

/**
 * Local seam matching F3's frozen `useConnection()` hook.
 * Driven by static mock state until F3's WebSocket store lands.
 */
export function useLobbyConnection(): LobbyConnectionState {
  return {
    status: "connected",
    attempts: 0,
    lastError: null,
  };
}

/**
 * Local seam matching F3's frozen `useRoomState()` hook.
 * Uses `sampleRoom` from `protocol.fixtures.ts` until F3's store lands.
 */
export function useLobbyRoomState(fallbackRoomCode?: string): LobbyRoomState {
  const normalizedFallback = fallbackRoomCode?.trim().toUpperCase();

  return {
    roomCode: normalizedFallback || sampleRoom.room_code,
    players: sampleRoom.players,
    status: sampleRoom.status,
    yourColor: "white",
    connection: "connected",
  };
}
