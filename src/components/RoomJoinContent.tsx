import type { User } from "@supabase/supabase-js";
import {
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { Clock, LoaderCircle, SendHorizonal, X } from "lucide-react";
import { getMyMembership, requestToJoin, leaveRoom } from "@/services/rooms";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UsernameField } from "@/components/UsernameField";

export function RoomJoinContent({
  user,
  membership,
  joinMutation,
}: {
  user: User | null | undefined;
  membership: Awaited<ReturnType<typeof getMyMembership>> | undefined;
  joinMutation: UseMutationResult<
    Awaited<ReturnType<typeof requestToJoin>>,
    Error,
    void
  >;
}) {
  const queryClient = useQueryClient();
  const displayName = user?.user_metadata?.display_name as string | undefined;

  const cancelMutation = useMutation({
    mutationFn: () => leaveRoom(membership!.room_id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["membership", membership!.room_id],
      });
    },
  });

  const isPendingApproval = Boolean(membership && !membership.approved);

  return (
    <>
      <CardHeader className="border-b border-border pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Join room</CardTitle>
          {displayName && (
            <span className="truncate font-mono text-xs text-muted-foreground">
              {displayName}
            </span>
          )}
        </div>
        <CardDescription>
          {displayName
            ? "Send a join request and wait for the host to let you in."
            : "Choose a display name before requesting access to this room."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <UsernameField />

        {isPendingApproval ? (
          <div className="flex flex-col gap-3">
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-3.5"
            >
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-medium text-foreground">
                  Waiting for host approval
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Ask the host to approve your request in the lobby. You will
                  enter automatically.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <X />
              )}
              Cancel request
            </Button>

            {cancelMutation.isError && (
              <p role="alert" className="text-center text-xs text-destructive">
                {cancelMutation.error.message ||
                  "Couldn't cancel your request."}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={() => joinMutation.mutate()}
              disabled={joinMutation.isPending || !displayName}
            >
              {joinMutation.isPending ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Sending request...
                </>
              ) : (
                <>
                  <SendHorizonal />
                  Request to join
                </>
              )}
            </Button>

            {joinMutation.isError && (
              <p role="alert" className="text-center text-xs text-destructive">
                {joinMutation.error.message ||
                  "Couldn't send your request. Please try again."}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </>
  );
}
