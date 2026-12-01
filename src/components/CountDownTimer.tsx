import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function CountdownTimer({
  secondsLeft,
}: {
  secondsLeft: number | null;
}) {
  if (secondsLeft === null) return null;

  const isUrgent = secondsLeft <= 15;

  return (
    <div
      role="timer"
      aria-label={`${secondsLeft} seconds remaining`}
      className={cn(
        "inline-flex h-9 min-w-[3.5rem] items-center justify-center gap-1.5 rounded-md border px-2.5 font-mono text-sm font-semibold tabular-nums transition-colors",
        isUrgent
          ? "border-destructive/45 bg-destructive/12 text-destructive"
          : "border-border bg-muted/60 text-foreground",
      )}
    >
      {isUrgent ? (
        <span className="size-1.5 rounded-full bg-destructive motion-safe:animate-pulse" />
      ) : (
        <Clock className="size-3.5 text-muted-foreground" />
      )}
      <span>{secondsLeft}s</span>
    </div>
  );
}
