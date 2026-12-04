"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { useParams, useRouter } from "next/navigation";

import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import { Dialog } from "@/components/common/dialog";
import { Toast } from "@/components/common/toast";
import type { PlayerColor, PlayerPublic } from "@/types/protocol";

import { getLobbyErrorMessage } from "./error-messages";
import {
  LobbyActionError,
  useLobbyActions,
  useLobbyConnection,
  useLobbyRoomState,
  type ConnectionStatus,
  type LobbyConnectionState,
  type LobbyRoomState,
} from "./lobby-actions";

/*
 * Navigation & leaving contract (02-routes-and-navigation.md §4):
 * - `/game/[roomCode]`, waiting: explicit Leave button opens a confirmation
 *   Dialog -> on confirm calls F3's `leaveRoom()`, then `router.push("/")`.
 * - Waiting -> Active game transition is NOT a navigation: F4's composition
 *   unmounts WaitingRoom when server-authoritative `status` changes from
 *   `"waiting"` to `"active"` on the same URL.
 */

export interface WaitingRoomProps {
  /** Optional mock overrides for dev preview; F4 mounts `<WaitingRoom />` with no props. */
  mockRoomState?: LobbyRoomState;
  mockConnection?: LobbyConnectionState;
  onMockLeave?: () => void;
}

interface ConnectionPresentation {
  label: string;
  dotClass: string;
  textClass: string;
}

function getConnectionPresentation(
  connection: LobbyConnectionState,
): ConnectionPresentation {
  const map: Record<ConnectionStatus, ConnectionPresentation> = {
    connected: {
      label: "Connected",
      dotClass: "bg-success",
      textClass: "text-success",
    },
    connecting: {
      label: "Connecting…",
      dotClass: "bg-primary",
      textClass: "text-muted-foreground",
    },
    reconnecting: {
      label:
        connection.attempts > 0
          ? `Reconnecting (attempt ${connection.attempts})…`
          : "Reconnecting…",
      dotClass: "bg-primary",
      textClass: "text-muted-foreground",
    },
    disconnected: {
      label: "Disconnected",
      dotClass: "bg-destructive",
      textClass: "text-destructive",
    },
    idle: {
      label: "Not connected",
      dotClass: "bg-muted-foreground",
      textClass: "text-muted-foreground",
    },
  };

  return map[connection.status];
}

function SeatRow({
  color,
  player,
  isYou,
}: {
  color: PlayerColor;
  player: PlayerPublic | undefined;
  isYou: boolean;
}) {
  const colorLabel = color === "white" ? "White" : "Black";
  const chipClass =
    color === "white"
      ? "border border-border bg-surface text-foreground"
      : "border border-border bg-foreground text-background";

  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-semibold ${chipClass}`}
        >
          {colorLabel}
        </span>

        {player ? (
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {player.nickname}
            </span>
            {isYou ? (
              <span className="shrink-0 rounded bg-surface px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                You
              </span>
            ) : null}
          </div>
        ) : (
          <span className="text-sm italic text-muted-foreground">
            Waiting for opponent…
          </span>
        )}
      </div>

      {player ? (
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${
            player.connected ? "text-success" : "text-destructive"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              player.connected ? "bg-success" : "bg-destructive"
            }`}
          />
          {player.connected ? "Online" : "Disconnected"}
        </span>
      ) : null}
    </li>
  );
}

const emptySubscribe = () => () => {};

function useCanShare(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () =>
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
}

/**
 * Waiting room panel rendered at `/game/[roomCode]` while `status === "waiting"`.
 * Displays the shareable room code, copy/share actions, White/Black seats,
 * connection status from F3, and a confirmed Leave flow.
 */
export function WaitingRoom({
  mockRoomState,
  mockConnection,
  onMockLeave,
}: WaitingRoomProps) {
  const params = useParams<{ roomCode?: string }>();
  const router = useRouter();
  const { leaveRoom, loading: leaving } = useLobbyActions();

  const paramRoomCode =
    typeof params?.roomCode === "string"
      ? decodeURIComponent(params.roomCode).trim().toUpperCase()
      : undefined;

  const liveRoomState = useLobbyRoomState(paramRoomCode);
  const liveConnection = useLobbyConnection();

  const roomState = mockRoomState ?? liveRoomState;
  const connection = mockConnection ?? liveConnection;

  const displayRoomCode = (
    roomState.roomCode ??
    paramRoomCode ??
    ""
  ).toUpperCase();

  const [copied, setCopied] = useState(false);
  const canShare = useCanShare();
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: "info" | "success" | "error";
  } | null>(null);

  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const whitePlayer = roomState.players.find((p) => p.color === "white");
  const blackPlayer = roomState.players.find((p) => p.color === "black");
  const connectionInfo = getConnectionPresentation(connection);

  async function handleCopy() {
    if (!displayRoomCode) return;

    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setToast({
        message: "Clipboard unavailable — select the code above to copy.",
        variant: "info",
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(displayRoomCode);
      setCopied(true);
      setToast({
        message: "Room code copied to clipboard.",
        variant: "success",
      });

      if (copiedTimerRef.current !== null) {
        clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setToast({
        message: "Could not copy automatically — select the code above.",
        variant: "error",
      });
    }
  }

  async function handleShare() {
    if (
      !displayRoomCode ||
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function"
    ) {
      return;
    }

    try {
      await navigator.share({
        title: "Rechess",
        text: `Join my Rechess game with room code ${displayRoomCode}`,
        url: window.location.href,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setToast({
        message: "Could not open share sheet. Try copying the code instead.",
        variant: "info",
      });
    }
  }

  async function handleConfirmLeave() {
    if (leaving) return;

    try {
      await leaveRoom();
      setLeaveDialogOpen(false);
      if (onMockLeave) {
        onMockLeave();
      } else {
        router.push("/");
      }
    } catch (err) {
      const code = err instanceof LobbyActionError ? err.code : "INTERNAL";
      setToast({
        message: getLobbyErrorMessage(code),
        variant: "error",
      });
    }
  }

  return (
    <section
      aria-labelledby="waiting-room-heading"
      className="flex flex-1 flex-col items-center justify-center px-6 py-10"
    >
      <div className="flex w-full max-w-md flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1
            id="waiting-room-heading"
            className="text-3xl font-bold tracking-tight text-foreground"
          >
            Waiting Room
          </h1>
          <p className="text-sm text-muted-foreground">
            Share this code with your friend to start the match.
          </p>
          <div
            role="status"
            aria-live="polite"
            className={`mt-1 inline-flex items-center gap-2 text-xs font-medium ${connectionInfo.textClass}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${connectionInfo.dotClass}`}
            />
            <span>{connectionInfo.label}</span>
          </div>
        </header>

        <Card className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Room code
            </span>
            <p
              aria-label={`Room code ${displayRoomCode}`}
              className="select-all rounded-lg border border-border bg-surface-muted px-4 py-3 text-center text-3xl font-bold tracking-widest text-foreground"
            >
              {displayRoomCode}
            </p>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="primary"
                onClick={handleCopy}
                disabled={!displayRoomCode}
                className="w-full"
              >
                {copied ? "Copied" : "Copy code"}
              </Button>

              {canShare ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleShare}
                  disabled={!displayRoomCode}
                  className="w-full"
                >
                  Share
                </Button>
              ) : null}
            </div>

            {copied ? (
              <p
                role="status"
                aria-live="polite"
                className="text-center text-xs font-medium text-success"
              >
                Copied to clipboard
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Players
            </h2>
            <ul className="flex flex-col gap-2">
              <SeatRow
                color="white"
                player={whitePlayer}
                isYou={roomState.yourColor === "white"}
              />
              <SeatRow
                color="black"
                player={blackPlayer}
                isYou={roomState.yourColor === "black"}
              />
            </ul>
          </div>

          <Button
            type="button"
            variant="secondary"
            disabled={leaving}
            onClick={() => setLeaveDialogOpen(true)}
            className="w-full"
          >
            Leave room
          </Button>
        </Card>
      </div>

      <Dialog
        open={leaveDialogOpen}
        onClose={() => {
          if (!leaving) setLeaveDialogOpen(false);
        }}
        title="Leave the room?"
        description="Leave the room? The other player will be notified."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            disabled={leaving}
            onClick={() => setLeaveDialogOpen(false)}
          >
            Stay
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={leaving}
            onClick={handleConfirmLeave}
          >
            Leave room
          </Button>
        </div>
      </Dialog>

      <Toast
        open={toast !== null}
        message={toast?.message ?? ""}
        variant={toast?.variant ?? "info"}
        onDismiss={() => setToast(null)}
      />
    </section>
  );
}
