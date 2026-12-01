import type { User } from "@supabase/supabase-js";
import type { UseMutationResult } from "@tanstack/react-query";
import { ArrowLeft, LoaderCircle, Trophy } from "lucide-react";
import type { getRoomBySlug } from "@/services/rooms";
import type { returnToLobby } from "@/services/game";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scoreboard } from "@/components/Scoreboard";

export function GameOverView({
  room,
  user,
  isHost,
  onlineUserIds,
  returnToLobbyMutation,
}: {
  room: Awaited<ReturnType<typeof getRoomBySlug>>;
  user: User | null | undefined;
  isHost: boolean;
  onlineUserIds: Set<string>;
  returnToLobbyMutation: UseMutationResult<
    Awaited<ReturnType<typeof returnToLobby>>,
    Error,
    void
  >;
}) {
  return (
    <>
      <CardHeader className="border-b border-border pb-4 text-center">
        <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-xl border border-border bg-muted/50">
          <Trophy className="size-5 text-rank-gold" />
        </div>
        <CardTitle className="text-lg">Match complete</CardTitle>
        <CardDescription>Final standings for this room.</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <Scoreboard
          roomId={room.id}
          currentUserId={user?.id}
          onlineUserIds={onlineUserIds}
          variant="full"
        />

        {isHost ? (
          <div className="flex flex-col gap-1.5">
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={() => returnToLobbyMutation.mutate()}
              disabled={returnToLobbyMutation.isPending}
            >
              {returnToLobbyMutation.isPending ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Returning to lobby...
                </>
              ) : (
                <>
                  <ArrowLeft />
                  Return to lobby
                </>
              )}
            </Button>
            {returnToLobbyMutation.isError && (
              <p role="alert" className="text-center text-xs text-destructive">
                {returnToLobbyMutation.error.message ||
                  "Couldn't return to the lobby. Please try again."}
              </p>
            )}
          </div>
        ) : (
          <p className="text-center text-xs text-muted-foreground">
            Waiting for the host to return to the lobby.
          </p>
        )}
      </CardContent>
    </>
  );
}
