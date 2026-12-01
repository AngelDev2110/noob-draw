import { useAuth } from "@/context/AuthContext";
import {
  getApprovedMembers,
  removeMember,
  getRoomBySlug,
} from "@/services/rooms";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { UserMinus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { LoaderBar } from "./ui/LoaderBar";

export function ApprovedMembers({
  room,
  className,
  onlineUserIds,
  isHost = false,
}: {
  room: Awaited<ReturnType<typeof getRoomBySlug>>;
  className?: string;
  onlineUserIds: Set<string>;
  isHost?: boolean;
}) {
  const { user } = useAuth() || {};
  const queryClient = useQueryClient();

  const {
    data: members,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["members", room?.id],
    queryFn: () => getApprovedMembers(room!.id),
    enabled: !!room && !!user,
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeMember(room!.id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members", room?.id] });
    },
  });

  const list = members ?? [];
  const onlineCount = list.filter((m) => onlineUserIds.has(m.user_id)).length;

  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          <Users className="size-3.5" />
          <span>Players</span>
          <span className="font-mono font-medium text-foreground tabular-nums">
            {list.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums">
          <span className="size-1.5 rounded-full bg-success" />
          <span>{onlineCount} online</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-muted/25">
        <LoaderBar
          isLoading={isLoading || isFetching}
          className="rounded-none"
        />

        {list.length === 0 ? (
          <div className="px-3 py-5 text-center text-xs text-muted-foreground">
            {isLoading ? "Loading players..." : "No players in the room yet."}
          </div>
        ) : (
          <ul className="studio-scroll max-h-52 divide-y divide-border/70 overflow-y-auto">
            {list.map((m) => {
              const isOnline = onlineUserIds.has(m.user_id);
              const isMe = m.user_id === user?.id;
              const memberIsHost = m.user_id === room?.created_by;

              return (
                <li
                  key={m.user_id}
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <div className="relative shrink-0">
                    <div className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-xs font-medium text-foreground">
                      {m.display_name?.charAt(0).toUpperCase() ?? "?"}
                    </div>
                    <span
                      aria-label={isOnline ? "Online" : "Offline"}
                      className={cn(
                        "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-card",
                        isOnline ? "bg-success" : "bg-muted-foreground/40",
                      )}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {m.display_name ?? "Unknown"}
                      {isMe && (
                        <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                          (you)
                        </span>
                      )}
                    </span>
                  </div>

                  {memberIsHost ? (
                    <span className="shrink-0 rounded-sm border border-border bg-card px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
                      Host
                    </span>
                  ) : (
                    isHost && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="destructive-ghost"
                            className="shrink-0"
                            aria-label={`Remove ${m.display_name ?? "player"}`}
                            disabled={removeMutation.isPending}
                          >
                            <UserMinus className="size-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Remove {m.display_name ?? "this player"}?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              They will be removed from the room and lose their
                              progress in the current game.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => removeMutation.mutate(m.user_id)}
                            >
                              Remove player
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
