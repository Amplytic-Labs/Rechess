import {
  clearPlayerToken,
  loadPlayerToken,
  savePlayerToken,
} from "@/security/player-token";
import { useConnectionStore } from "@/store/connection-store";
import { useGameStore } from "@/store/game-store";
import { useRoomStore } from "@/store/room-store";
import {
  type ClientCommand,
  type ClientEnvelope,
  PROTOCOL_VERSION,
  type Promotion,
  type ServerEnvelope,
} from "@/types/protocol";

import { getWebSocketUrl } from "./config";

class RechessWebSocketService {
  private socket: WebSocket | null = null;
  private generation = 0;
  private reconnectTimer: number | null = null;
  private activeRoomCode: string | null = null;
  private intentionalClose = false;
  private listenersBound = false;

  private bindWindowListeners(): void {
    if (this.listenersBound || typeof window === "undefined") return;
    this.listenersBound = true;

    window.addEventListener("online", () => {
      if (this.activeRoomCode && !this.isConnected()) {
        this.connect(this.activeRoomCode);
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (
        document.visibilityState === "visible" &&
        this.activeRoomCode &&
        !this.isConnected()
      ) {
        this.connect(this.activeRoomCode);
      }
    });
  }

  public isConnected(): boolean {
    return this.socket !== null && this.socket.readyState === WebSocket.OPEN;
  }

  public connect(roomCode?: string): void {
    if (typeof window === "undefined") return;
    this.bindWindowListeners();

    if (roomCode) {
      this.activeRoomCode = roomCode.trim().toUpperCase();
    }

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.intentionalClose = false;
    this.clearReconnectTimer();

    const gen = ++this.generation;
    const connStore = useConnectionStore.getState();
    connStore.setStatus(connStore.attempts > 0 ? "reconnecting" : "connecting");

    const ws = new WebSocket(getWebSocketUrl());
    this.socket = ws;

    ws.onopen = () => {
      if (gen !== this.generation) return;
      const store = useConnectionStore.getState();
      store.setStatus("connected");
      store.resetAttempts();
      store.setError(null);

      if (this.activeRoomCode) {
        const token = loadPlayerToken(this.activeRoomCode);
        if (token) {
          this.send({
            type: "session.resume",
            payload: { room_code: this.activeRoomCode, player_token: token },
          });
        }
      }
    };

    ws.onmessage = (event) => {
      if (gen !== this.generation) return;
      if (typeof event.data !== "string") return;
      try {
        const parsed = JSON.parse(event.data) as ServerEnvelope;
        this.handleServerEnvelope(parsed);
      } catch {
        // Ignore malformed JSON frames
      }
    };

    ws.onclose = () => {
      if (gen !== this.generation) return;
      this.socket = null;
      if (this.intentionalClose) {
        useConnectionStore.getState().setStatus("disconnected");
        return;
      }
      this.scheduleReconnect();
    };

    ws.onerror = () => {
      if (gen !== this.generation) return;
      // onclose will handle reconnect scheduling
    };
  }

  private scheduleReconnect(): void {
    if (typeof window === "undefined" || !this.activeRoomCode) {
      useConnectionStore.getState().setStatus("disconnected");
      return;
    }

    const token = loadPlayerToken(this.activeRoomCode);
    if (!token) {
      useConnectionStore.getState().setStatus("disconnected");
      return;
    }

    const conn = useConnectionStore.getState();
    if (conn.attempts >= 8) {
      conn.setStatus("disconnected");
      return;
    }

    conn.incrementAttempts();
    conn.setStatus("reconnecting");

    const baseDelay = Math.min(8000, 500 * Math.pow(2, conn.attempts));
    const jitter = Math.random() * 250;
    this.reconnectTimer = window.setTimeout(() => {
      this.connect();
    }, baseDelay + jitter);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  public disconnect(): void {
    this.intentionalClose = true;
    this.clearReconnectTimer();
    this.generation += 1;
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    useConnectionStore.getState().setStatus("disconnected");
  }

  public send(command: ClientCommand): boolean {
    if (!this.isConnected() || !this.socket) {
      return false;
    }
    const envelope: ClientEnvelope = {
      v: PROTOCOL_VERSION,
      id: crypto.randomUUID(),
      ...command,
    };
    this.socket.send(JSON.stringify(envelope));
    return true;
  }

  private handleServerEnvelope(envelope: ServerEnvelope): void {
    const roomStore = useRoomStore.getState();
    const gameStore = useGameStore.getState();
    const connStore = useConnectionStore.getState();

    switch (envelope.type) {
      case "room.created": {
        const { room_code, player_id, player_token, color, room } =
          envelope.payload;
        this.activeRoomCode = room_code;
        savePlayerToken(room_code, player_token);
        roomStore.setRoomPublic(room, player_id, color);
        break;
      }
      case "room.joined": {
        const { player_id, player_token, color, room } = envelope.payload;
        this.activeRoomCode = room.room_code;
        savePlayerToken(room.room_code, player_token);
        roomStore.setRoomPublic(room, player_id, color);
        break;
      }
      case "session.ready": {
        const { player_id, color, snapshot } = envelope.payload;
        this.activeRoomCode = snapshot.room_code;
        roomStore.setIdentity(player_id, color);
        roomStore.syncFromSnapshot(
          snapshot.room_code,
          snapshot.status,
          snapshot.players,
        );
        gameStore.replaceFromResume(snapshot);
        break;
      }
      case "game.state": {
        const rev = typeof envelope.revision === "number" ? envelope.revision : 0;
        const snapshot = envelope.payload;
        gameStore.applySnapshot(snapshot, rev);
        roomStore.syncFromSnapshot(
          snapshot.room_code,
          snapshot.status,
          snapshot.players,
        );
        break;
      }
      case "game.finished": {
        const rev = typeof envelope.revision === "number" ? envelope.revision : 0;
        const { snapshot } = envelope.payload;
        gameStore.applySnapshot(snapshot, rev);
        roomStore.syncFromSnapshot(
          snapshot.room_code,
          snapshot.status,
          snapshot.players,
        );
        break;
      }
      case "player.presence": {
        const { player_id, connected } = envelope.payload;
        roomStore.updatePresence(player_id, connected);
        break;
      }
      case "game.move_rejected": {
        const { error, message, snapshot } = envelope.payload;
        gameStore.handleMoveRejected(
          { code: error, message },
          snapshot,
          envelope.revision,
        );
        if (snapshot) {
          roomStore.syncFromSnapshot(
            snapshot.room_code,
            snapshot.status,
            snapshot.players,
          );
        }
        break;
      }
      case "server.error": {
        const { error, message } = envelope.payload;
        connStore.setError({ code: error, message });
        roomStore.setError(error);
        if (error === "INVALID_TOKEN" && this.activeRoomCode) {
          clearPlayerToken(this.activeRoomCode);
        }
        break;
      }
    }
  }

  public createRoom(nickname: string): void {
    useRoomStore.getState().setLoading(true);
    this.connect();
    this.send({ type: "room.create", payload: { nickname } });
  }

  public joinRoom(roomCode: string, nickname: string): void {
    const normalized = roomCode.trim().toUpperCase();
    this.activeRoomCode = normalized;
    useRoomStore.getState().setLoading(true);
    this.connect(normalized);
    this.send({
      type: "room.join",
      payload: { room_code: normalized, nickname },
    });
  }

  public submitMove(
    from: string,
    to: string,
    promotion: Promotion | null,
  ): void {
    const game = useGameStore.getState();
    if (game.pending !== null) return;
    const expectedRevision = Math.max(0, game.revision);
    game.setPending({ from, to, promotion });
    const sent = this.send({
      type: "game.move",
      payload: { from, to, promotion, expected_revision: expectedRevision },
    });
    if (!sent) {
      game.setPending(null);
    }
  }

  public offerDraw(): void {
    const game = useGameStore.getState();
    if (game.pending !== null) return;
    this.send({
      type: "game.offer_draw",
      payload: { expected_revision: Math.max(0, game.revision) },
    });
  }

  public acceptDraw(): void {
    const game = useGameStore.getState();
    if (game.pending !== null) return;
    this.send({
      type: "game.accept_draw",
      payload: { expected_revision: Math.max(0, game.revision) },
    });
  }

  public resign(): void {
    const game = useGameStore.getState();
    if (game.pending !== null) return;
    this.send({
      type: "game.resign",
      payload: { expected_revision: Math.max(0, game.revision) },
    });
  }

  public rematch(): void {
    const game = useGameStore.getState();
    if (game.pending !== null) return;
    this.send({
      type: "game.rematch",
      payload: { expected_revision: Math.max(0, game.revision) },
    });
  }

  public leaveRoom(): void {
    this.send({ type: "room.leave", payload: {} });
    if (this.activeRoomCode) {
      clearPlayerToken(this.activeRoomCode);
      this.activeRoomCode = null;
    }
    this.disconnect();
    useRoomStore.getState().reset();
    useGameStore.getState().reset();
  }
}

export const websocketService = new RechessWebSocketService();
