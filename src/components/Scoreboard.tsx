import { useQuery } from "@tanstack/react-query";
import { Crown, Medal } from "lucide-react";
import { getScoreboard } from "@/services/game";
import { cn } from "@/lib/utils";
import { LoaderBar } from "./ui/LoaderBar";

export function Scoreboard({
  roomId,
  currentUserId,
  onlineUserIds,
  variant = "compact",
  className,
}: {
  roomId: string;
  currentUserId?: string;
  onlineUserIds?: Set<string>;
  variant?: "compact" | "full";
  className?: string;
}) {
  const {
    data: players,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["scoreboard", roomId],
    queryFn: () => getScoreboard(roomId),
    enabled: !!roomId,
  });

  const ranked = [...(players ?? [])].sort((a, b) => b.score - a.score);

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-lg border border-border bg-muted/25 text-left",
        className,
      )}
    >
      <LoaderBar isLoading={isLoading || isFetching} className="rounded-none" />

      {ranked.length === 0 && !isLoading ? (
        <p className="px-3 py-4 text-center text-xs text-muted-foreground">
          No scores recorded yet.
        </p>
      ) : (
        <ul className="studio-scroll max-h-64 divide-y divide-border/70 overflow-y-auto">
          {ranked.map((player, index) => {
            const isMe = player.user_id === currentUserId;
            const isWinner = variant === "full" && index === 0;
            const isOnline = onlineUserIds?.has(player.user_id) ?? false;

            return (
              <li
                key={player.user_id}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5",
                  isWinner && "bg-primary/8",
                  isMe && !isWinner && "bg-muted/60",
                )}
              >
                <div className="flex w-6 shrink-0 items-center justify-center">
                  <RankIndicator rank={index} />
                </div>

                <div className="relative shrink-0">
                  <div className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-xs font-medium text-foreground">
                    {player.display_name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  {onlineUserIds && (
                    <span
                      aria-label={isOnline ? "Online" : "Offline"}
                      className={cn(
                        "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-card",
                        isOnline ? "bg-success" : "bg-muted-foreground/40",
                      )}
                    />
                  )}
                </div>

                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                  {player.display_name ?? "Unknown"}
                  {isMe && (
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      (you)
                    </span>
                  )}
                </span>

                <span
                  className={cn(
                    "shrink-0 rounded-sm px-2 py-0.5 font-mono text-xs font-semibold tabular-nums",
                    isWinner
                      ? "bg-primary/14 text-primary"
                      : "border border-border bg-card text-foreground",
                  )}
                >
                  {player.score} pts
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function RankIndicator({ rank }: { rank: number }) {
  if (rank === 0) {
    return <Crown className="size-4 text-rank-gold" aria-label="1st place" />;
  }
  if (rank === 1) {
    return <Medal className="size-4 text-rank-silver" aria-label="2nd place" />;
  }
  if (rank === 2) {
    return <Medal className="size-4 text-rank-bronze" aria-label="3rd place" />;
  }
  return (
    <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
      {rank + 1}
    </span>
  );
}
