export type WordSlot = {
  char: string | null;
  revealed: boolean;
  isSpace: boolean;
};

/**
 * Builds deterministic fixed-slot display data for the secret word or progressive hint mask.
 */
export function buildWordSlots({
  wordLength,
  revealedLetters,
  fullWord,
}: {
  wordLength?: number | null;
  revealedLetters?: Map<number, string>;
  fullWord?: string | null;
}): WordSlot[] {
  if (fullWord) {
    return Array.from(fullWord, (rawChar) => {
      const isSpace = rawChar === " ";
      return {
        char: isSpace ? null : rawChar.toUpperCase(),
        revealed: !isSpace,
        isSpace,
      };
    });
  }

  if (!wordLength || wordLength <= 0) return [];

  return Array.from({ length: wordLength }, (_, index) => {
    const letter = revealedLetters?.get(index);
    if (letter === " ") {
      return { char: null, revealed: false, isSpace: true };
    }
    return {
      char: letter ? letter.toUpperCase() : null,
      revealed: Boolean(letter),
      isSpace: false,
    };
  });
}
