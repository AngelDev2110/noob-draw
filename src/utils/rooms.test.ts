import { describe, expect, it } from "vitest";
import {
  buildRoomInviteUrl,
  createRoomSlug,
  isValidRoomSlug,
  parseRoomSlugInput,
  ROOM_SLUG_LENGTH,
} from "./rooms";

describe("rooms utilities", () => {
  it("generates an 8-character lowercase alphanumeric room slug", () => {
    const slug = createRoomSlug();
    expect(slug).toHaveLength(ROOM_SLUG_LENGTH);
    expect(slug).toMatch(/^[a-z0-9]{8}$/);
  });

  it("normalizes raw room codes regardless of casing or surrounding spaces", () => {
    expect(parseRoomSlugInput("  1A2b3C4d  ")).toBe("1a2b3c4d");
    expect(parseRoomSlugInput("ab-cd-12-34")).toBe("abcd1234");
    expect(parseRoomSlugInput("   ")).toBe("");
  });

  it("extracts the room slug from full invite URLs with base paths, query strings, or hashes", () => {
    expect(
      parseRoomSlugInput("https://www.angeldlt.dev/noob-draw/rooms/1a2b3c4d"),
    ).toBe("1a2b3c4d");
    expect(
      parseRoomSlugInput(
        "https://www.angeldlt.dev/noob-draw/rooms/9Z8Y7X6W/?utm_source=chat#top",
      ),
    ).toBe("9z8y7x6w");
    expect(parseRoomSlugInput("/rooms/k9m2p4q8/")).toBe("k9m2p4q8");
  });

  it("validates exact room slug lengths after parsing", () => {
    expect(isValidRoomSlug("1a2b3c4d")).toBe(true);
    expect(
      isValidRoomSlug("https://www.angeldlt.dev/noob-draw/rooms/1a2b3c4d"),
    ).toBe(true);
    expect(isValidRoomSlug("1a2b3c4")).toBe(false);
    expect(isValidRoomSlug("1a2b3c4d9")).toBe(false);
    expect(isValidRoomSlug("")).toBe(false);
  });

  it("builds normalized invite URLs without duplicate slashes", () => {
    expect(
      buildRoomInviteUrl("1a2b3c4d", "https://www.angeldlt.dev", "/noob-draw/"),
    ).toBe("https://www.angeldlt.dev/noob-draw/rooms/1a2b3c4d");
    expect(
      buildRoomInviteUrl("1a2b3c4d", "https://www.angeldlt.dev/", "noob-draw"),
    ).toBe("https://www.angeldlt.dev/noob-draw/rooms/1a2b3c4d");
    expect(buildRoomInviteUrl("1a2b3c4d", "http://localhost:5173", "/")).toBe(
      "http://localhost:5173/rooms/1a2b3c4d",
    );
  });
});
