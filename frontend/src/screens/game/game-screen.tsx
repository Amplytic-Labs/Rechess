"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ChessBoard, type BoardMove } from "@/components/chess/chess-board";
import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import { Toast } from "@/components/common/toast";
import { useConnection } from "@/hooks/connection";
import { useGameState } from "@/hooks/game-state";
import { useRoomActions } from "@/hooks/room-actions";
import { useRoomState } from "@/hooks/room-state";
import { WaitingRoom } from "@/screens/lobby/waiting-room";
import type { GameSnapshot, PlayerColor } from "@/types/protocol";
import {
  sampleFinishedSnapshot,
  sampleSnapshot,
} from "@/types/protocol.fixtures";

import { ConnectionBanner } from "./connection-banner";
import { DrawOfferBanner } from "./draw-offer-banner";
import { getFriendlyErrorMessage } from "./error-messages";
import { GameActions } from "./game-actions";
import { GameHeader } from "./game-header";
import { GameResultModal } from "./game-result-modal";
import { MoveHistory } from "./move-history";
import { PlayerInfo } from "./player-info";
import { TurnIndicator } from "./turn-indicator";

export function GameScreen() {
  const params = useParams<{ roomCode: string }>();
  const router = useRouter();
  const urlRoomCode = (params?.roomCode ?? "").toUpperCase();

  const {
    connectRoom,
    submitMove,
    offerDraw,
    acceptDraw,
    resign,
    rematch,
    leaveRoom,
  } = useRoomActions();
  const { players, status, yourColor, error: roomError } = useRoomState();
  const { snapshot, revision, pending, lastError, clearError } = useGameState();
  const { status: connectionStatus } = useConnection();

  const [demoActive, setDemoActive] = useState(() => urlRoomCode === "DEMO");
  const [demoOrientation, setDemoOrientation] = useState<PlayerColor>("black");
  const [demoFinished, setDemoFinished] = useState(false);
  const [demoToast, setDemoToast] = useState<string | null>(null);
  const [rematchVoteKey, setRematchVoteKey] = useState<number | null>(null);

  useEffect(() => {
    if (demoActive || !urlRoomCode) return;
    connectRoom(urlRoomCode);
  }, [demoActive, urlRoomCode, connectRoom]);

  const handleLeave = () => {
    if (!demoActive) {
      leaveRoom();
    }
    router.replace("/");
  };

  // Waiting room state (F1's WaitingRoom mounted here)
  if (!demoActive && status === "waiting") {
    return (
      <WaitingRoom
        roomCode={urlRoomCode}
        players={players}
        onLeave={handleLeave}
      />
    );
  }

  // Expired room state
  if (!demoActive && status === "expired") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md space-y-4 p-6 text-center">
          <h1 className="text-xl font-bold text-foreground">Room Expired</h1>
          <p className="text-sm text-muted-foreground">
            {getFriendlyErrorMessage("ROOM_EXPIRED")}
          </p>
          <Button variant="primary" className="w-full" onClick={handleLeave}>
            Back to Menu
          </Button>
        </Card>
      </main>
    );
  }

  const activeSnapshot: GameSnapshot | null = demoActive
    ? demoFinished
      ? sampleFinishedSnapshot
      : sampleSnapshot
    : snapshot;

  // Loading / resuming state before first snapshot arrives
  if (!activeSnapshot) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md space-y-4 p-6 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
          <h1 className="text-lg font-semibold text-foreground">
            Joining room {urlRoomCode}…
          </h1>
          <p className="text-sm text-muted-foreground">
            {connectionStatus === "disconnected"
              ? "Unable to reach the game server right now."
              : "Restoring authoritative game state from server."}
          </p>
          {roomError && (
            <p className="text-sm font-medium text-destructive">
              {getFriendlyErrorMessage(roomError)}
            </p>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <Button
              variant="primary"
              onClick={() => setDemoActive(true)}
            >
              Preview 3D Board (Offline Demo)
            </Button>
            <Button variant="secondary" onClick={handleLeave}>
              Back to Menu
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const effectiveColor: PlayerColor = demoActive
    ? demoOrientation
    : (yourColor ?? "white");

  const activePlayers =
    !demoActive && players.length > 0 ? players : activeSnapshot.players;

  const youPlayer = activePlayers.find((p) => p.color === effectiveColor);
  const opponentPlayer = activePlayers.find((p) => p.color !== effectiveColor);
  const opponentColor: PlayerColor =
    effectiveColor === "white" ? "black" : "white";

  const isGameOver =
    activeSnapshot.result !== null || activeSnapshot.status === "finished";
  const isGameLive = activeSnapshot.status === "active" && !isGameOver;
  const rematchVoted = !demoActive && rematchVoteKey === revision;

  const boardDisabled = demoActive
    ? demoFinished || activeSnapshot.turn !== effectiveColor
    : pending !== null ||
      activeSnapshot.turn !== effectiveColor ||
      connectionStatus !== "connected" ||
      isGameOver;

  const handleBoardMove = (move: BoardMove) => {
    if (demoActive) {
      setDemoToast(
        `3D Move selected: ${move.from} → ${move.to}${move.promotion ? `=${move.promotion.toUpperCase()}` : ""} (awaiting server in live mode)`,
      );
      return;
    }
    submitMove(move.from, move.to, move.promotion);
  };

  const handleRematch = () => {
    if (demoActive) {
      setDemoFinished(false);
      return;
    }
    setRematchVoteKey(revision);
    rematch();
  };

  const activeToastMessage = demoActive
    ? demoToast
    : lastError
      ? getFriendlyErrorMessage(lastError.code)
      : roomError
        ? getFriendlyErrorMessage(roomError)
        : null;

  return (
    <main className="flex flex-1 flex-col bg-background">
      <GameHeader
        roomCode={activeSnapshot.room_code}
        gameStatus={activeSnapshot.game_status}
        connectionStatus={connectionStatus}
        isGameLive={isGameLive}
        isDemoMode={demoActive}
        onLeave={handleLeave}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4">
        <ConnectionBanner
          connectionStatus={connectionStatus}
          opponentConnected={opponentPlayer?.connected ?? false}
          opponentNickname={opponentPlayer?.nickname ?? "Opponent"}
          isGameLive={isGameLive}
          isDemoMode={demoActive}
        />

        <DrawOfferBanner
          visible={
            isGameLive &&
            activeSnapshot.draw_offer !== null &&
            activeSnapshot.draw_offer !== effectiveColor
          }
          opponentNickname={opponentPlayer?.nickname ?? "Opponent"}
          disabled={pending !== null || connectionStatus !== "connected"}
          onAcceptDraw={acceptDraw}
        />

        {demoActive && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs">
            <span className="font-medium text-muted-foreground">
              Offline 3D Preview — using authoritative protocol fixtures (1. e4)
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  setDemoOrientation((c) => (c === "white" ? "black" : "white"))
                }
              >
                Flip Camera ({demoOrientation === "white" ? "White" : "Black"})
              </Button>
              <Button
                variant="secondary"
                onClick={() => setDemoFinished((f) => !f)}
              >
                {demoFinished ? "Show Active Position" : "Preview Checkmate"}
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)] lg:items-start">
          {/* Board column (mobile-first order: opponent -> turn/result -> 3D board -> you) */}
          <section className="flex min-w-0 flex-col gap-3">
            <PlayerInfo
              player={opponentPlayer}
              fallbackColor={opponentColor}
              isYou={false}
              isActiveTurn={isGameLive && activeSnapshot.turn === opponentColor}
            />

            {activeSnapshot.result ? (
              <GameResultModal
                result={activeSnapshot.result}
                yourColor={effectiveColor}
                rematchVoted={rematchVoted}
                pending={pending !== null}
                onRematch={handleRematch}
                onLeave={handleLeave}
              />
            ) : (
              <TurnIndicator
                turn={activeSnapshot.turn}
                yourColor={effectiveColor}
                gameStatus={activeSnapshot.game_status}
                pending={pending !== null}
              />
            )}

            <div className="mx-auto w-full max-w-[min(100%,calc(100dvh-14rem))]">
              <ChessBoard
                snapshot={activeSnapshot}
                orientation={effectiveColor}
                disabled={boardDisabled}
                onMoveSubmit={handleBoardMove}
              />
            </div>

            <PlayerInfo
              player={youPlayer}
              fallbackColor={effectiveColor}
              isYou={true}
              isActiveTurn={isGameLive && activeSnapshot.turn === effectiveColor}
              pending={pending !== null}
            />
          </section>

          {/* Side panel (move history + game controls) */}
          <aside className="flex min-w-0 flex-col gap-3">
            <MoveHistory
              moveHistory={activeSnapshot.move_history}
              revision={revision}
            />

            <GameActions
              roomStatus={activeSnapshot.status}
              result={activeSnapshot.result}
              drawOffer={activeSnapshot.draw_offer}
              yourColor={effectiveColor}
              pending={pending !== null}
              disabled={
                demoActive
                  ? false
                  : connectionStatus !== "connected" || pending !== null
              }
              rematchVoted={rematchVoted}
              onOfferDraw={() => {
                if (demoActive) {
                  setDemoToast("Draw offer is sent via WebSocket in live mode.");
                  return;
                }
                offerDraw();
              }}
              onAcceptDraw={acceptDraw}
              onResign={() => {
                if (demoActive) {
                  setDemoFinished(true);
                  return;
                }
                resign();
              }}
              onRematch={handleRematch}
              onLeave={handleLeave}
            />
          </aside>
        </div>
      </div>

      <Toast
        message={activeToastMessage}
        tone={demoActive ? "info" : "error"}
        onDismiss={() => {
          if (demoActive) {
            setDemoToast(null);
          } else {
            clearError();
          }
        }}
      />
    </main>
  );
}
