import {
  getRoomBySlug,
  getMyMembership,
  requestToJoin,
  updateRoomLanguage,
} from "@/services/rooms";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/card";
import { LobbySkeleton } from "@/components/LobbySkeleton";
import { RoomErrorContent } from "@/components/RoomErrorContent";
import { RoomLobbyContent } from "@/components/RoomLobbyContent";
import { RoomJoinContent } from "@/components/RoomJoinContent";
import { GameView } from "@/components/GameView";
import { GameOverView } from "@/components/GameOverView";
import { ExitRoomButton } from "@/components/ExitRoomButton";
import { useGameChannel } from "@/hooks/useGameChannel";
import { useServerClock } from "@/hooks/useServerClock";
import { useRoomMembershipRealtime } from "@/hooks/useRoomMembershipRealtime";
import { useTurnAdvancer } from "@/hooks/useTurnAdvancer";
import { getGameState, startGame, returnToLobby } from "@/services/game";
import {
  TURN_DURATION,
  ROUND_END_DURATION,
  STALE_BUFFER,
} from "@/constants/game";

function RoomContent({
  maxWidth,
  slug,
  roomId,
  showExit,
  fitViewport,
  children,
}: {
  maxWidth: string;
  slug: string;
  roomId: string | undefined;
  showExit: boolean;
  fitViewport: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`mx-auto flex w-full ${maxWidth} flex-col gap-2.5 ${
        fitViewport ? "h-[calc(100dvh-4.5rem)] min-h-0 sm:h-[calc(100dvh-5rem)]" : ""
      }`}
    >
      {showExit && (
        <div className="flex shrink-0 items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Room</span>
            <span className="rounded-sm border border-border bg-card px-2 py-0.5 font-mono font-medium tracking-wider text-foreground shadow-2xs">
              {slug}
            </span>
          </div>
          <ExitRoomButton roomId={roomId} />
        </div>
      )}
      {children}
    </div>
  );
}

export function RoomView() {
  const { slug } = useParams({ from: "/rooms/$slug" });
  const { user } = useAuth() || {};
  const queryClient = useQueryClient();

  const {
    data: room,
    isLoading: isRoomLoading,
    isError: isRoomError,
  } = useQuery({
    queryKey: ["room", slug],
    queryFn: () => getRoomBySlug(slug),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false, // a nonexistent slug is a real error, not a transient one
  });

  const { data: membership, isLoading: isMembershipLoading } = useQuery({
    queryKey: ["membership", room?.id],
    queryFn: () => getMyMembership(room!.id),
    enabled: !!room,
  });

  const isHost = user?.id === room?.created_by;

  const joinMutation = useMutation({
    mutationFn: () => requestToJoin(room!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["membership", room?.id] });
    },
  });

  const {
    broadcastGameStarted,
    broadcastReturnToLobby,
    onlineUserIds,
    visibleUserIds,
    channel,
  } = useGameChannel(room?.id);

  const { data: gameState } = useQuery({
    queryKey: ["gameState", room?.id],
    queryFn: () => getGameState(room!.id),
    enabled: !!room,
  });

  const leaderCandidates =
    visibleUserIds.size > 0 ? visibleUserIds : onlineUserIds;
  const leaderId = [...leaderCandidates].sort()[0];
  const isLeader = !!user?.id && leaderId === user.id;

  useTurnAdvancer(room?.id, channel, gameState?.status, isLeader);

  const startGameMutation = useMutation({
    mutationFn: () => startGame(room!.id),
    onSuccess: () => {
      broadcastGameStarted();
    },
  });

  const returnToLobbyMutation = useMutation({
    mutationFn: () => returnToLobby(room!.id),
    onSuccess: () => {
      broadcastReturnToLobby();
    },
  });

  const updateLanguageMutation = useMutation({
    mutationFn: (language: string) => updateRoomLanguage(room!.id, language),
    onSuccess: (updatedRoom) => {
      queryClient.setQueryData(["room", slug], updatedRoom);
    },
  });

  useRoomMembershipRealtime(room, user, isHost);

  const { serverOffset, now } = useServerClock();

  function isTimestampFresh(
    startedAt: string | null | undefined,
    durationSeconds: number,
  ): boolean {
    if (!startedAt) return false;
    const elapsed = (now + serverOffset - new Date(startedAt).getTime()) / 1000;
    return elapsed < durationSeconds + STALE_BUFFER;
  }

  const isGameActive =
    (gameState?.status === "playing" &&
      isTimestampFresh(gameState.turn_started_at, TURN_DURATION)) ||
    (gameState?.status === "round_end" &&
      isTimestampFresh(gameState.round_end_started_at, ROUND_END_DURATION));

  let content;
  let maxWidth = "max-w-md";
  let showExit = true;

  if (isRoomError) {
    showExit = false;
    content = (
      <Card className="w-full">
        <RoomErrorContent />
      </Card>
    );
  } else if (isRoomLoading || isMembershipLoading) {
    content = (
      <Card className="w-full">
        <LobbySkeleton />
      </Card>
    );
  } else if (!room) {
    showExit = false;
    content = (
      <Card className="w-full">
        <RoomErrorContent notFound />
      </Card>
    );
  } else if (isGameActive && gameState) {
    maxWidth = "max-w-6xl";
    content = (
      <GameView
        room={room}
        user={user}
        channel={channel}
        gameState={gameState}
        serverOffset={serverOffset}
        onlineUserIds={onlineUserIds}
      />
    );
  } else if (gameState?.status === "finished" && membership?.approved) {
    content = (
      <Card className="w-full">
        <GameOverView
          room={room}
          user={user}
          isHost={isHost}
          onlineUserIds={onlineUserIds}
          returnToLobbyMutation={returnToLobbyMutation}
        />
      </Card>
    );
  } else if (membership?.approved) {
    content = (
      <Card className="w-full">
        <RoomLobbyContent
          onlineUserIds={onlineUserIds}
          room={room}
          user={user}
          isHost={isHost}
          startGameMutation={startGameMutation}
          updateLanguageMutation={updateLanguageMutation}
        />
      </Card>
    );
  } else {
    content = (
      <Card className="w-full">
        <RoomJoinContent
          user={user}
          membership={membership}
          joinMutation={joinMutation}
        />
      </Card>
    );
  }

  return (
    <RoomContent
      maxWidth={maxWidth}
      slug={slug}
      roomId={room?.id}
      showExit={showExit}
      fitViewport={Boolean(isGameActive && gameState)}
    >
      {content}
    </RoomContent>
  );
}
