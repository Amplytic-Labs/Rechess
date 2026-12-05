"use client";

import { useCallback } from "react";

import { websocketService } from "@/services/websocket";
import type { Promotion } from "@/types/protocol";

export function useRoomActions() {
  const createRoom = useCallback((nickname: string) => {
    websocketService.createRoom(nickname);
  }, []);

  const joinRoom = useCallback((roomCode: string, nickname: string) => {
    websocketService.joinRoom(roomCode, nickname);
  }, []);

  const connectRoom = useCallback((roomCode: string) => {
    websocketService.connect(roomCode);
  }, []);

  const submitMove = useCallback(
    (from: string, to: string, promotion: Promotion | null) => {
      websocketService.submitMove(from, to, promotion);
    },
    [],
  );

  const offerDraw = useCallback(() => {
    websocketService.offerDraw();
  }, []);

  const acceptDraw = useCallback(() => {
    websocketService.acceptDraw();
  }, []);

  const resign = useCallback(() => {
    websocketService.resign();
  }, []);

  const rematch = useCallback(() => {
    websocketService.rematch();
  }, []);

  const leaveRoom = useCallback(() => {
    websocketService.leaveRoom();
  }, []);

  return {
    createRoom,
    joinRoom,
    connectRoom,
    submitMove,
    offerDraw,
    acceptDraw,
    resign,
    rematch,
    leaveRoom,
  };
}
