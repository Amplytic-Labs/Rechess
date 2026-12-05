const KEY_PREFIX = "rechess:token:";

function normalizeRoomCode(roomCode: string): string {
  return roomCode.trim().toUpperCase();
}

export function savePlayerToken(roomCode: string, token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${KEY_PREFIX}${normalizeRoomCode(roomCode)}`, token);
  } catch {
    // Ignore storage quota/privacy mode errors gracefully
  }
}

export function loadPlayerToken(roomCode: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(`${KEY_PREFIX}${normalizeRoomCode(roomCode)}`);
  } catch {
    return null;
  }
}

export function clearPlayerToken(roomCode: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`${KEY_PREFIX}${normalizeRoomCode(roomCode)}`);
  } catch {
    // Ignore storage errors
  }
}
