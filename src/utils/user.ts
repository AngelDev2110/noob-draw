import { getRandomCombination } from ".";

export const NICKNAME_MIN_LENGTH = 3;
export const NICKNAME_MAX_LENGTH = 20;

export function getRandomUserNumHash() {
  const characters = "0123456789";

  return getRandomCombination(4, characters);
}

export function extractBaseDisplayName(
  displayName: string | undefined | null,
): string {
  return displayName?.replace(/#\d+$/, "") ?? "";
}

export type NicknameValidation = {
  normalized: string;
  valid: boolean;
  changed: boolean;
  reason: "too_short" | "too_long" | "unchanged" | "ready";
};

export function validateNickname(
  raw: string,
  currentDisplayName?: string | null,
): NicknameValidation {
  const normalized = raw.trim();
  const currentBase = extractBaseDisplayName(currentDisplayName).trim();

  if (normalized.length < NICKNAME_MIN_LENGTH) {
    return {
      normalized,
      valid: false,
      changed: normalized !== currentBase,
      reason: "too_short",
    };
  }

  if (normalized.length > NICKNAME_MAX_LENGTH) {
    return {
      normalized,
      valid: false,
      changed: normalized !== currentBase,
      reason: "too_long",
    };
  }

  const changed = normalized !== currentBase;
  return {
    normalized,
    valid: true,
    changed,
    reason: changed ? "ready" : "unchanged",
  };
}
