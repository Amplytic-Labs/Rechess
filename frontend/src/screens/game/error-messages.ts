import type { ErrorCode } from "@/types/protocol";

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  ROOM_NOT_FOUND: "That room no longer exists.",
  ROOM_FULL: "That room already has two players.",
  ROOM_EXPIRED: "This room has expired.",
  INVALID_TOKEN: "Your session could not be restored.",
  NOT_YOUR_TURN: "It's not your turn yet.",
  ILLEGAL_MOVE: "That move isn't legal in this position.",
  STALE_REVISION: "Position changed — showing the latest move.",
  GAME_FINISHED: "The game is already over.",
  INVALID_PAYLOAD: "Something went wrong — try again.",
  UNSUPPORTED_VERSION: "The app needs an update to connect.",
  RATE_LIMITED: "Too many actions — wait a moment.",
  INTERNAL: "Something went wrong on our side.",
};

export function getFriendlyErrorMessage(code: ErrorCode): string {
  return ERROR_MESSAGES[code];
}
