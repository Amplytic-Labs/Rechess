import type { ErrorCode } from "@/types/protocol";

/**
 * Exhaustive mapping from protocol `ErrorCode` values to user-friendly,
 * non-technical lobby messages (RULES.md §4: never display raw JSON).
 */
export const LOBBY_ERROR_MESSAGES: Record<ErrorCode, string> = {
  ROOM_NOT_FOUND: "No room with that code. Check the code and try again.",
  ROOM_FULL: "That room already has two players.",
  ROOM_EXPIRED: "That room has expired. Create a new one.",
  INVALID_PAYLOAD: "Please check your nickname and room code.",
  RATE_LIMITED: "Too many attempts. Please wait a moment.",
  UNSUPPORTED_VERSION: "The app needs an update to connect.",
  INTERNAL: "Something went wrong. Please try again.",
  INVALID_TOKEN: "Your previous session expired. Create or join a room to play.",
  NOT_YOUR_TURN: "It is not your turn right now.",
  ILLEGAL_MOVE: "That move is not legal.",
  STALE_REVISION: "Game state updated. Please try again.",
  GAME_FINISHED: "That game has already finished.",
};

const ROOM_CODE_FIELD_ERRORS: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  "ROOM_NOT_FOUND",
  "ROOM_FULL",
  "ROOM_EXPIRED",
]);

/** Return the friendly UI message for a protocol error code. */
export function getLobbyErrorMessage(code: ErrorCode): string {
  return LOBBY_ERROR_MESSAGES[code];
}

/**
 * Whether an error should appear inline on the room-code input rather than
 * in a general banner.
 */
export function isRoomCodeFieldError(code: ErrorCode): boolean {
  return ROOM_CODE_FIELD_ERRORS.has(code);
}
