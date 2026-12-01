import { getRandomCombination } from ".";

export const ROOM_SLUG_LENGTH = 8;
const SLUG_CHARACTERS = "abcdefghijklmnopqrstuvwxyz0123456789";

export function createRoomSlug() {
  return getRandomCombination(ROOM_SLUG_LENGTH, SLUG_CHARACTERS);
}

/**
 * Extracts a normalized room code from either a raw code (e.g. "1A2B3C4D")
 * or a pasted invite URL (e.g. "https://www.angeldlt.dev/noob-draw/rooms/1a2b3c4d").
 */
export function parseRoomSlugInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const withoutQueryOrHash = trimmed.split(/[?#]/)[0] ?? "";
  const segments = withoutQueryOrHash.split("/").filter(Boolean);
  const candidate = segments.at(-1) ?? withoutQueryOrHash;

  return candidate.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function isValidRoomSlug(raw: string): boolean {
  const parsed = parseRoomSlugInput(raw);
  return parsed.length === ROOM_SLUG_LENGTH;
}

export function buildRoomInviteUrl(
  slug: string,
  origin: string,
  baseUrl = "/",
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanBase = baseUrl.startsWith("/") ? baseUrl : `/${baseUrl}`;
  const normalizedBase = cleanBase.endsWith("/") ? cleanBase : `${cleanBase}/`;
  return `${cleanOrigin}${normalizedBase}rooms/${slug}`;
}
