import { describe, expect, it } from "vitest";
import {
  extractBaseDisplayName,
  NICKNAME_MAX_LENGTH,
  validateNickname,
} from "./user";

describe("user utilities", () => {
  it("strips the trailing numeric tag from a display name", () => {
    expect(extractBaseDisplayName("Alex#4821")).toBe("Alex");
    expect(extractBaseDisplayName("NoobPlayer")).toBe("NoobPlayer");
    expect(extractBaseDisplayName(undefined)).toBe("");
    expect(extractBaseDisplayName(null)).toBe("");
  });

  it("rejects nicknames shorter than 3 characters after trimming", () => {
    const result = validateNickname("  ab ", "Alex#1234");
    expect(result.valid).toBe(false);
    expect(result.reason).toBe("too_short");
    expect(result.normalized).toBe("ab");
  });

  it("rejects nicknames exceeding maximum length", () => {
    const longName = "a".repeat(NICKNAME_MAX_LENGTH + 1);
    const result = validateNickname(longName, "Alex#1234");
    expect(result.valid).toBe(false);
    expect(result.reason).toBe("too_long");
  });

  it("detects unchanged nicknames against the current display name base", () => {
    const result = validateNickname("  Alex  ", "Alex#9042");
    expect(result.valid).toBe(true);
    expect(result.changed).toBe(false);
    expect(result.reason).toBe("unchanged");
  });

  it("marks valid edited nicknames as ready to save", () => {
    const result = validateNickname("  River  ", "Alex#9042");
    expect(result.valid).toBe(true);
    expect(result.changed).toBe(true);
    expect(result.reason).toBe("ready");
    expect(result.normalized).toBe("River");
  });
});
