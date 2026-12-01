import type { User } from "@supabase/supabase-js";
import type { UseMutationResult } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Play } from "lucide-react";
import {
  getApprovedMembers,
  getRoomBySlug,
  updateRoomLanguage,
} from "@/services/rooms";
import { startGame } from "@/services/game";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RoomSlug } from "@/components/RoomSlug";
import { ApprovedMembers } from "@/components/ApprovedMembers";
import { PendingMembers } from "@/components/PendingMembers";
import { cn } from "@/lib/utils";

const ROOM_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
] as const;

export function RoomLobbyContent({
  room,
  user,
  isHost,
  startGameMutation,
  updateLanguageMutation,
  onlineUserIds,
}: {
  room: Awaited<ReturnType<typeof getRoomBySlug>>;
  user: User | null | undefined;
  isHost: boolean;
  startGameMutation: UseMutationResult<
    Awaited<ReturnType<typeof startGame>>,
    Error,
    void
  >;
  updateLanguageMutation: UseMutationResult<
    Awaited<ReturnType<typeof updateRoomLanguage>>,
    Error,
    string
  >;
  onlineUserIds: Set<string>;
}) {
  const { data: approvedMembers } = useQuery({
    queryKey: ["members", room?.id],
    queryFn: () => getApprovedMembers(room!.id),
    enabled: !!room && isHost,
  });

  const playerCount = approvedMembers?.length ?? 0;
  const needsMorePlayers = playerCount < 2;
  const activeLanguageLabel =
    ROOM_LANGUAGES.find((l) => l.code === room.language)?.label ??
    room.language.toUpperCase();

  return (
    <>
      <CardHeader className="border-b border-border pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Lobby</CardTitle>
          {user?.user_metadata?.display_name && (
            <span className="truncate font-mono text-xs text-muted-foreground">
              {user.user_metadata.display_name}
            </span>
          )}
        </div>
        <CardDescription>
          {isHost
            ? "Share the code, approve guests, and start when ready."
            : "Waiting for the host to start the next match."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <RoomSlug slug={room.slug} />

        <ApprovedMembers
          room={room}
          onlineUserIds={onlineUserIds}
          isHost={isHost}
        />

        {isHost && <PendingMembers room={room} />}

        <Separator />

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-foreground">Word language</span>

          {isHost ? (
            <div
              role="radiogroup"
              aria-label="Word language"
              className="inline-flex rounded-md border border-border bg-muted p-0.5"
            >
              {ROOM_LANGUAGES.map(({ code, label }) => {
                const isSelected = room.language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={
                      updateLanguageMutation.isPending ||
                      startGameMutation.isPending
                    }
                    onClick={() => updateLanguageMutation.mutate(code)}
                    className={cn(
                      "cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50",
                      isSelected
                        ? "bg-card text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="rounded-sm border border-border bg-muted/50 px-2 py-0.5 text-xs font-medium text-foreground">
              {activeLanguageLabel}
            </span>
          )}
        </div>

        {isHost && (
          <div className="flex flex-col gap-1.5">
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={() => startGameMutation.mutate()}
              disabled={startGameMutation.isPending || needsMorePlayers}
            >
              {startGameMutation.isPending ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Starting match...
                </>
              ) : (
                <>
                  <Play />
                  Start game
                </>
              )}
            </Button>

            {needsMorePlayers && (
              <p className="text-center text-xs text-muted-foreground">
                At least 2 players are needed to start.
              </p>
            )}

            {startGameMutation.isError && (
              <p role="alert" className="text-center text-xs text-destructive">
                {startGameMutation.error.message ||
                  "Couldn't start the game. Please try again."}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </>
  );
}
