import { buildWordSlots } from "@/utils/word";
import { cn } from "@/lib/utils";

export function WordDisplay({
  isDrawer,
  word,
  wordLength,
  revealedLetters,
  revealedWord,
}: {
  isDrawer: boolean;
  word?: string;
  wordLength?: number | null;
  revealedLetters?: Map<number, string>;
  revealedWord?: string | null;
}) {
  if (isDrawer && word) {
    return (
      <div className="flex flex-col items-center gap-0.5 text-center">
        <span className="text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase">
          Draw this
        </span>
        <span className="font-mono text-base font-semibold tracking-[0.16em] text-primary sm:text-lg">
          {word.toUpperCase()}
        </span>
      </div>
    );
  }

  if (!isDrawer && wordLength) {
    if (revealedWord) {
      return (
        <div className="flex flex-col items-center gap-0.5 text-center">
          <span className="text-[0.6875rem] font-medium tracking-wider text-success uppercase">
            Guessed
          </span>
          <span className="font-mono text-lg font-semibold tracking-[0.18em] text-success sm:text-xl">
            {revealedWord.toUpperCase()}
          </span>
        </div>
      );
    }

    const slots = buildWordSlots({ wordLength, revealedLetters });

    return (
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase">
          Guess the word{" "}
          <span className="font-mono tabular-nums">({wordLength})</span>
        </span>
        <div
          aria-label={`Word with ${wordLength} letters`}
          className="flex flex-wrap items-end justify-center gap-1.5"
        >
          {slots.map((slot, index) =>
            slot.isSpace ? (
              <span key={index} className="w-2.5" aria-hidden="true" />
            ) : (
              <span
                key={index}
                className={cn(
                  "inline-flex h-7 w-5 items-center justify-center border-b-2 font-mono text-base font-semibold sm:w-6 sm:text-lg",
                  slot.revealed
                    ? "border-primary text-foreground"
                    : "border-border text-transparent",
                )}
              >
                {slot.char ?? "_"}
              </span>
            ),
          )}
        </div>
      </div>
    );
  }

  return null;
}
