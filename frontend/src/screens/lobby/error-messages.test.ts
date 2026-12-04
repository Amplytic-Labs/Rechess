import { describe, expect, it } from "vitest";

import type { ErrorCode } from "@/types/protocol";

import {
  LOBBY_ERROR_MESSAGES,
  getLobbyErrorMessage,
  isRoomCodeFieldError,
} from "./error-messages";

const ALL_ERROR_CODES: ErrorCode[] = [
  "ROOM_NOT_FOUND",
  "ROOM_FULL",
  "ROOM_EXPIRED",
  "INVALID_TOKEN",
  "NOT_YOUR_TURN",
  "ILLEGAL_MOVE",
  "STALE_REVISION",
  "GAME_FINISHED",
  "INVALID_PAYLOAD",
  "UNSUPPORTED_VERSION",
  "RATE_LIMITED",
  "INTERNAL",
];

describe("LOBBY_ERROR_MESSAGES", () => {
  it("provides a non-empty friendly message for every ErrorCode", () => {
    for (const code of ALL_ERROR_CODES) {
      const message = getLobbyErrorMessage(code);
      expect(typeof message).toBe("string");
      expect(message.trim().length).toBeGreaterThan(0);
      expect(message.startsWith("{")).toBe(false);
    }

    expect(Object.keys(LOBBY_ERROR_MESSAGES).sort()).toEqual(
      [...ALL_ERROR_CODES].sort(),
    );
  });

  it("matches the documented lobby messages", () => {
    expect(getLobbyErrorMessage("ROOM_NOT_FOUND")).toBe(
      "No room with that code. Check the code and try again.",
    );
    expect(getLobbyErrorMessage("ROOM_FULL")).toBe(
      "That room already has two players.",
    );
    expect(getLobbyErrorMessage("ROOM_EXPIRED")).toBe(
      "That room has expired. Create a new one.",
    );
    expect(getLobbyErrorMessage("INVALID_PAYLOAD")).toBe(
      "Please check your nickname and room code.",
    );
    expect(getLobbyErrorMessage("RATE_LIMITED")).toBe(
      "Too many attempts. Please wait a moment.",
    );
    expect(getLobbyErrorMessage("UNSUPPORTED_VERSION")).toBe(
      "The app needs an update to connect.",
    );
    expect(getLobbyErrorMessage("INTERNAL")).toBe(
      "Something went wrong. Please try again.",
    );
  });
});

describe("isRoomCodeFieldError", () => {
  it("flags room-code specific errors for inline input display", () => {
    expect(isRoomCodeFieldError("ROOM_NOT_FOUND")).toBe(true);
    expect(isRoomCodeFieldError("ROOM_FULL")).toBe(true);
    expect(isRoomCodeFieldError("ROOM_EXPIRED")).toBe(true);

    expect(isRoomCodeFieldError("INVALID_PAYLOAD")).toBe(false);
    expect(isRoomCodeFieldError("RATE_LIMITED")).toBe(false);
    expect(isRoomCodeFieldError("INTERNAL")).toBe(false);
  });
});
