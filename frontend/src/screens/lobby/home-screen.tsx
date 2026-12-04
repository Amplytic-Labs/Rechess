"use client";

import { useState, type FormEvent } from "react";

import { useRouter } from "next/navigation";

import { Button } from "@/components/common/button";
import { Card } from "@/components/common/card";
import { Input } from "@/components/common/input";
import { Toast } from "@/components/common/toast";

import {
  getLobbyErrorMessage,
  isRoomCodeFieldError,
} from "./error-messages";
import { LobbyActionError, useLobbyActions } from "./lobby-actions";
import {
  NICKNAME_MAX_LENGTH,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  validateNickname,
  validateRoomCode,
} from "./validation";

/*
 * Navigation & leaving contract (02-routes-and-navigation.md §4):
 * - `/` (home): nothing to leave; createRoom/joinRoom navigates to
 *   `/game/${roomCode}` (uppercase room code only; never player_token).
 * - `/game/[roomCode]`: waiting/active/finished all share this single URL;
 *   Leaving returns here (`/`).
 */

/**
 * Lobby home screen rendered at `/`. Combines guest nickname entry,
 * Create Room, and Join Room on a single responsive mobile-first screen.
 */
export function HomeScreen() {
  const router = useRouter();
  const { createRoom, joinRoom, loading, error, clearError } =
    useLobbyActions();

  const [nickname, setNickname] = useState("");
  const [nicknameTouched, setNicknameTouched] = useState(false);

  const [roomCode, setRoomCode] = useState("");
  const [roomCodeTouched, setRoomCodeTouched] = useState(false);

  const [pendingAction, setPendingAction] = useState<"create" | "join" | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const nicknameValidation = validateNickname(nickname);
  const roomCodeValidation = validateRoomCode(roomCode);

  const showNicknameError =
    !nicknameValidation.valid && (nicknameTouched || nickname.length > 0);

  const nicknameError = showNicknameError
    ? nicknameValidation.error
    : undefined;

  const trimmedUpperCode = roomCode.trim().toUpperCase();
  const hasInvalidRoomCodeChar =
    trimmedUpperCode.length > 0 &&
    Array.from(trimmedUpperCode).some(
      (char) => !ROOM_CODE_ALPHABET.includes(char),
    );

  const showRoomCodeClientError =
    !roomCodeValidation.valid && (roomCodeTouched || hasInvalidRoomCodeChar);

  const serverRoomCodeError =
    error && isRoomCodeFieldError(error)
      ? getLobbyErrorMessage(error)
      : undefined;

  const roomCodeError = showRoomCodeClientError
    ? roomCodeValidation.error
    : serverRoomCodeError;

  const bannerError =
    error && !isRoomCodeFieldError(error)
      ? getLobbyErrorMessage(error)
      : undefined;

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNicknameTouched(true);

    if (!nicknameValidation.valid || loading) {
      return;
    }

    setPendingAction("create");
    try {
      const result = await createRoom(nicknameValidation.value);
      router.push(`/game/${result.roomCode.toUpperCase()}`);
    } catch (err) {
      const code = err instanceof LobbyActionError ? err.code : "INTERNAL";
      if (!isRoomCodeFieldError(code)) {
        setToastMessage(getLobbyErrorMessage(code));
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleJoinSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNicknameTouched(true);
    setRoomCodeTouched(true);

    if (!nicknameValidation.valid || !roomCodeValidation.valid || loading) {
      return;
    }

    setPendingAction("join");
    try {
      const result = await joinRoom(
        roomCodeValidation.value,
        nicknameValidation.value,
      );
      router.push(`/game/${result.roomCode.toUpperCase()}`);
    } catch (err) {
      const code = err instanceof LobbyActionError ? err.code : "INTERNAL";
      if (!isRoomCodeFieldError(code)) {
        setToastMessage(getLobbyErrorMessage(code));
      }
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Rechess
          </h1>
          <p className="text-base text-muted-foreground">
            Play chess with a friend — no account needed.
          </p>
        </header>

        {bannerError ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive bg-surface px-4 py-3 text-sm font-medium text-destructive"
          >
            {bannerError}
          </div>
        ) : null}

        <Card className="flex flex-col gap-6">
          <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
            <Input
              label="Nickname"
              name="nickname"
              placeholder="Enter your name"
              hint={`1–${NICKNAME_MAX_LENGTH} characters.`}
              maxLength={NICKNAME_MAX_LENGTH}
              autoComplete="nickname"
              value={nickname}
              error={nicknameError}
              disabled={loading}
              onChange={(event) => {
                setNickname(event.target.value);
                if (error) clearError();
              }}
              onBlur={() => setNicknameTouched(true)}
            />

            <Button
              type="submit"
              variant="primary"
              loading={pendingAction === "create"}
              disabled={!nicknameValidation.valid || loading}
              className="w-full"
            >
              Create room
            </Button>
          </form>

          <div className="flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Or join a room
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleJoinSubmit} className="flex flex-col gap-4">
            <Input
              label="Room code"
              name="roomCode"
              placeholder="ABC23XY9"
              hint="8-character code shared by the host."
              maxLength={ROOM_CODE_LENGTH}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              value={roomCode}
              error={roomCodeError}
              disabled={loading}
              className="uppercase tracking-widest"
              onChange={(event) => {
                setRoomCode(event.target.value.toUpperCase());
                if (error) clearError();
              }}
              onBlur={() => setRoomCodeTouched(true)}
            />

            <Button
              type="submit"
              variant="secondary"
              loading={pendingAction === "join"}
              disabled={
                !nicknameValidation.valid || !roomCodeValidation.valid || loading
              }
              className="w-full"
            >
              Join room
            </Button>
          </form>
        </Card>
      </div>

      <Toast
        open={toastMessage !== null}
        message={toastMessage ?? ""}
        variant="error"
        onDismiss={() => setToastMessage(null)}
      />
    </main>
  );
}
