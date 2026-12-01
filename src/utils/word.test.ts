import { describe, expect, it } from "vitest";
import { buildWordSlots } from "./word";

describe("buildWordSlots", () => {
  it("creates empty unrevealed slots for a hidden word", () => {
    const slots = buildWordSlots({ wordLength: 4 });
    expect(slots).toEqual([
      { char: null, revealed: false, isSpace: false },
      { char: null, revealed: false, isSpace: false },
      { char: null, revealed: false, isSpace: false },
      { char: null, revealed: false, isSpace: false },
    ]);
  });

  it("fills revealed hint letters in uppercase at their exact positions", () => {
    const revealedLetters = new Map<number, string>([
      [1, "a"],
      [3, "s"],
    ]);
    const slots = buildWordSlots({ wordLength: 4, revealedLetters });
    expect(slots).toEqual([
      { char: null, revealed: false, isSpace: false },
      { char: "A", revealed: true, isSpace: false },
      { char: null, revealed: false, isSpace: false },
      { char: "S", revealed: true, isSpace: false },
    ]);
  });

  it("renders full words with spaces preserved as separator slots", () => {
    const slots = buildWordSlots({ fullWord: "ice tea" });
    expect(slots).toHaveLength(7);
    expect(slots[3]).toEqual({ char: null, revealed: false, isSpace: true });
    expect(slots.map((s) => (s.isSpace ? " " : s.char)).join("")).toBe(
      "ICE TEA",
    );
  });

  it("returns an empty array when neither fullWord nor positive wordLength is provided", () => {
    expect(buildWordSlots({})).toEqual([]);
    expect(buildWordSlots({ wordLength: 0 })).toEqual([]);
    expect(buildWordSlots({ wordLength: null })).toEqual([]);
  });
});
