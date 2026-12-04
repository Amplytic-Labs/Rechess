import { describe, expect, it } from "vitest";

import {
  NICKNAME_MAX_LENGTH,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  normalizeNickname,
  normalizeRoomCode,
  validateNickname,
  validateRoomCode,
} from "./validation";

describe("normalizeNickname", () => {
  it("trims leading and trailing whitespace while preserving inner text", () => {
    expect(normalizeNickname("  Alice  ")).toBe("Alice");
    expect(normalizeNickname("\t Grand Master \n")).toBe("Grand Master");
  });

  it("returns an empty string for whitespace-only input", () => {
    expect(normalizeNickname("   ")).toBe("");
  });
});

describe("validateNickname", () => {
  it("rejects empty and whitespace-only nicknames", () => {
    expect(validateNickname("")).toEqual({
      valid: false,
      value: "",
      error: "Please enter a nickname.",
    });
    expect(validateNickname("   \t\n  ")).toEqual({
      valid: false,
      value: "",
      error: "Please enter a nickname.",
    });
  });

  it("accepts boundary lengths of 1 and 20 characters", () => {
    expect(validateNickname("A")).toEqual({ valid: true, value: "A" });

    const twenty = "A".repeat(NICKNAME_MAX_LENGTH);
    expect(validateNickname(`  ${twenty}  `)).toEqual({
      valid: true,
      value: twenty,
    });
  });

  it("rejects nicknames longer than 20 characters", () => {
    const twentyOne = "A".repeat(NICKNAME_MAX_LENGTH + 1);
    const result = validateNickname(twentyOne);

    expect(result.valid).toBe(false);
    expect(result.value).toBe(twentyOne);
    expect(result.error).toBe("Nickname must be 20 characters or fewer.");
  });

  it("counts Unicode code points rather than UTF-16 code units", () => {
    const twentyChessKings = "♔".repeat(20);
    const twentySurrogates = "😀".repeat(20);

    expect(validateNickname(twentyChessKings)).toEqual({
      valid: true,
      value: twentyChessKings,
    });
    expect(validateNickname(twentySurrogates)).toEqual({
      valid: true,
      value: twentySurrogates,
    });
    expect(validateNickname("😀".repeat(21)).valid).toBe(false);
  });

  it("rejects nicknames containing control characters", () => {
    expect(validateNickname("Alice\nBob")).toEqual({
      valid: false,
      value: "Alice\nBob",
      error: "Nickname cannot contain control characters.",
    });
    expect(validateNickname("Alice\u0000").valid).toBe(false);
    expect(validateNickname("Alice\u007F").valid).toBe(false);
    expect(validateNickname("Alice\u0085").valid).toBe(false);
  });
});

describe("normalizeRoomCode", () => {
  it("trims outer whitespace and converts to uppercase", () => {
    expect(normalizeRoomCode("  abcd2345  ")).toBe("ABCD2345");
    expect(normalizeRoomCode("\tabc23xy9\n")).toBe("ABC23XY9");
  });
});

describe("validateRoomCode", () => {
  it("rejects empty and whitespace-only room codes", () => {
    expect(validateRoomCode("")).toEqual({
      valid: false,
      value: "",
      error: "Please enter a room code.",
    });
    expect(validateRoomCode("   ")).toEqual({
      valid: false,
      value: "",
      error: "Please enter a room code.",
    });
  });

  it("accepts valid 8-character codes from the unambiguous alphabet", () => {
    expect(validateRoomCode("abc23xy9")).toEqual({
      valid: true,
      value: "ABC23XY9",
    });
    expect(validateRoomCode("  abcdefgh  ")).toEqual({
      valid: true,
      value: "ABCDEFGH",
    });

    for (const char of ROOM_CODE_ALPHABET) {
      const code = char.repeat(ROOM_CODE_LENGTH);
      expect(validateRoomCode(code)).toEqual({ valid: true, value: code });
    }
  });

  it("rejects ambiguous characters I, L, O, 0, 1 and non-alphanumeric characters", () => {
    for (const forbidden of ["I", "L", "O", "0", "1", "-", " "]) {
      const code = `ABCD${forbidden}234`;
      const result = validateRoomCode(code);
      expect(result.valid).toBe(false);
      expect(result.error).toBe(
        "Room code can only use letters A-Z (except I, L, O) and digits 2-9.",
      );
    }
  });

  it("rejects codes shorter or longer than 8 characters", () => {
    expect(validateRoomCode("ABC23XY")).toEqual({
      valid: false,
      value: "ABC23XY",
      error: "Room code must be 8 characters.",
    });
    expect(validateRoomCode("ABC23XY9Z")).toEqual({
      valid: false,
      value: "ABC23XY9Z",
      error: "Room code must be 8 characters.",
    });
  });
});
