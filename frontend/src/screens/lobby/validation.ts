export const NICKNAME_MIN_LENGTH = 1;
export const NICKNAME_MAX_LENGTH = 20;

export const ROOM_CODE_LENGTH = 8;
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const ROOM_CODE_CHAR_PATTERN = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]+$/;

export type ValidationResult =
  | { valid: true; value: string; error?: undefined }
  | { valid: false; value: string; error: string };

function hasControlCharacters(value: string): boolean {
  for (const char of value) {
    const code = char.codePointAt(0);
    if (
      code !== undefined &&
      (code <= 0x1f || (code >= 0x7f && code <= 0x9f))
    ) {
      return true;
    }
  }
  return false;
}

/** Trim outer whitespace from a raw nickname input before validation or send. */
export function normalizeNickname(raw: string): string {
  return raw.trim();
}

/**
 * Validate a player nickname against protocol v1 rules:
 * trimmed, 1–20 Unicode characters, and free of control characters.
 */
export function validateNickname(raw: string): ValidationResult {
  const value = normalizeNickname(raw);
  const length = Array.from(value).length;

  if (length < NICKNAME_MIN_LENGTH) {
    return {
      valid: false,
      value,
      error: "Please enter a nickname.",
    };
  }

  if (hasControlCharacters(value)) {
    return {
      valid: false,
      value,
      error: "Nickname cannot contain control characters.",
    };
  }

  if (length > NICKNAME_MAX_LENGTH) {
    return {
      valid: false,
      value,
      error: `Nickname must be ${NICKNAME_MAX_LENGTH} characters or fewer.`,
    };
  }

  return { valid: true, value };
}

/** Trim outer whitespace and uppercase a raw room code input. */
export function normalizeRoomCode(raw: string): string {
  return raw.trim().toUpperCase();
}

/**
 * Validate a room code against protocol v1 / B2 rules:
 * normalized to 8 characters from the unambiguous alphabet
 * `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (excludes I, L, O, 0, 1).
 */
export function validateRoomCode(raw: string): ValidationResult {
  const value = normalizeRoomCode(raw);

  if (value.length === 0) {
    return {
      valid: false,
      value,
      error: "Please enter a room code.",
    };
  }

  if (!ROOM_CODE_CHAR_PATTERN.test(value)) {
    return {
      valid: false,
      value,
      error:
        "Room code can only use letters A-Z (except I, L, O) and digits 2-9.",
    };
  }

  if (value.length !== ROOM_CODE_LENGTH) {
    return {
      valid: false,
      value,
      error: `Room code must be ${ROOM_CODE_LENGTH} characters.`,
    };
  }

  return { valid: true, value };
}
