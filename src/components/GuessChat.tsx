import { useState, useEffect, useRef, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

export function GuessChat({
  messages,
  onSend,
  onGuess,
  currentUserId,
  disabledReason,
}: {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  onGuess: (
    text: string,
  ) => Promise<{ correct: boolean; points_awarded: number }>;
  currentUserId?: string;
  disabledReason: "drawing" | "round_end" | null;
}) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const disabled = disabledReason !== null;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isSubmitting || disabled) return;

    setInput("");
    setIsSubmitting(true);

    try {
      const result = await onGuess(text);
      if (!result.correct) onSend(text);
    } finally {
      setIsSubmitting(false);
    }
  }

  const placeholder =
    disabledReason === "drawing"
      ? "You're drawing this round"
      : disabledReason === "round_end"
        ? "Round ended — next turn soon"
        : "Type a guess...";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Guesses
        </span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {messages.length}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="studio-scroll flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3.5 py-3"
      >
        {messages.length === 0 ? (
          <p className="my-auto text-center text-xs text-muted-foreground">
            {disabledReason === "drawing"
              ? "Player guesses will appear here."
              : "No guesses yet. Type your first guess below."}
          </p>
        ) : (
          messages.map((m) => {
            const isMine = Boolean(currentUserId && m.userId === currentUserId);
            return (
              <div
                key={m.id}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-sm leading-snug break-words",
                  isMine ? "bg-muted/75" : "bg-transparent",
                )}
              >
                <span
                  className={cn(
                    "font-medium",
                    isMine ? "text-primary" : "text-foreground",
                  )}
                >
                  {m.displayName}
                </span>
                <span className="text-muted-foreground">: </span>
                <span className="text-foreground/90">{m.text}</span>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 border-t border-border bg-muted/25 p-1.5"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          aria-label="Guess the word"
        />
        <Button
          type="submit"
          size="icon"
          disabled={disabled || isSubmitting || !input.trim()}
          aria-label="Send guess"
        >
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
