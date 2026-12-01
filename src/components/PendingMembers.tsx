import { useAuth } from "@/context/AuthContext";
import {
  getPendingMembers,
  approveMember,
  removeMember,
  getRoomBySlug,
} from "@/services/rooms";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Check, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { LoaderBar } from "./ui/LoaderBar";

export function PendingMembers({
  room,
  className,
}: {
  room: Awaited<ReturnType<typeof getRoomBySlug>>;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const { user } = useAuth() || {};

  const {
    data: pending,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["pending", room?.id],
    queryFn: () => getPendingMembers(room!.id),
    enabled: !!room && user?.id === room.created_by,
  });

  const approveMutation = useMutation({
    mutationFn: (userId: string) => approveMember(room!.id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending", room?.id] });
      queryClient.invalidateQueries({ queryKey: ["members", room?.id] });
    },
  });

  const denyMutation = useMutation({
    mutationFn: (userId: string) => removeMember(room!.id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending", room?.id] });
    },
  });

  const list = pending ?? [];
  const isBusy = approveMutation.isPending || denyMutation.isPending;

  if (list.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-between rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground",
          className,
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5" />
          Join requests
        </span>
        <span>{isLoading ? "Checking..." : "None pending"}</span>
      </div>
    );
  }

  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          <Clock className="size-3.5" />
          <span>Join requests</span>
        </div>
        <span className="rounded-sm bg-primary/12 px-1.5 py-0.5 font-mono text-xs font-semibold text-primary tabular-nums">
          {list.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-muted/25">
        <LoaderBar
          isLoading={isLoading || isFetching || isBusy}
          className="rounded-none"
        />

        <ul className="studio-scroll max-h-44 divide-y divide-border/70 overflow-y-auto">
          {list.map((p) => (
            <li key={p.user_id} className="flex items-center gap-2.5 px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {p.display_name ?? "Unknown"}
              </span>
              <Button
                type="button"
                size="icon-xs"
                variant="destructive-ghost"
                className="shrink-0"
                aria-label={`Deny ${p.display_name ?? "player"}`}
                onClick={() => denyMutation.mutate(p.user_id)}
                disabled={isBusy}
              >
                <X className="size-3.5" />
              </Button>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                className="shrink-0"
                onClick={() => approveMutation.mutate(p.user_id)}
                disabled={isBusy}
              >
                <Check className="size-3" />
                Approve
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
