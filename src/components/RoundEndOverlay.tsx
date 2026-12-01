import { Scoreboard } from "./Scoreboard";

export function RoundEndOverlay({
  word,
  secondsLeft,
  roomId,
  currentUserId,
  onlineUserIds,
}: {
  word: string | undefined;
  secondsLeft: number | null;
  roomId: string;
  currentUserId?: string;
  onlineUserIds?: Set<string>;
}) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center rounded-xl bg-background/88 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-border bg-card p-5 text-center shadow-md">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
            The word was
          </span>
          <span className="font-mono text-2xl font-semibold tracking-[0.16em] text-primary sm:text-3xl">
            {word?.toUpperCase() ?? "—"}
          </span>
          <span className="text-xs text-muted-foreground">
            Next round in{" "}
            <span className="font-mono font-medium text-foreground tabular-nums">
              {secondsLeft ?? "—"}s
            </span>
          </span>
        </div>

        <Scoreboard
          roomId={roomId}
          currentUserId={currentUserId}
          onlineUserIds={onlineUserIds}
          variant="compact"
        />
      </div>
    </div>
  );
}
