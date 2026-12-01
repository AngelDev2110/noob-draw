import { useEffect } from "react";
import type { User, RealtimeChannel } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import { getGameState, getMyWord, getRoundEndWord } from "@/services/game";
import type { getRoomBySlug } from "@/services/rooms";
import { DrawingCanvas } from "./DrawingCanvas";
import { WordDisplay } from "./DisplayWord";
import { GuessChat } from "./GuessChat";
import { CorrectGuessOverlay } from "./CorrectGuessOverlay";
import { CountdownTimer } from "./CountDownTimer";
import { RoundEndOverlay } from "./RoundEndOverlay";
import { useWordReveal } from "@/hooks/useWordReveal";
import { useGuessChat } from "@/hooks/useGuessChat";
import { useCountdown } from "@/hooks/useCountDown";
import { useCorrectGuess } from "@/hooks/useCorrectGuess";
import { useTimerSound } from "@/hooks/useTimerSound";
import { usePencilSound } from "@/hooks/usePencilSound";
import { TURN_DURATION, ROUND_END_DURATION } from "@/constants/game";

type Room = Awaited<ReturnType<typeof getRoomBySlug>>;
type GameState = Awaited<ReturnType<typeof getGameState>>;

export function GameView({
  room,
  user,
  channel,
  gameState,
  serverOffset,
  onlineUserIds,
}: {
  room: Room;
  user: User | null | undefined;
  channel: RealtimeChannel | null;
  gameState: GameState;
  serverOffset: number;
  onlineUserIds: Set<string>;
}) {
  const isDrawer = gameState.current_drawer === user?.id;
  const isPlaying = gameState.status === "playing";
  const displayName = user?.user_metadata?.display_name ?? "Unknown";

  const { data: myWord } = useQuery({
    queryKey: ["myWord", room.id, gameState.current_drawer],
    queryFn: () => getMyWord(room.id),
    enabled: isDrawer && isPlaying,
  });

  const { revealedLetters } = useWordReveal(channel, {
    isDrawer,
    myWord,
    turnStartedAt: gameState.turn_started_at,
    isPlaying,
    currentDrawer: gameState.current_drawer,
    serverOffset,
  });

  const { messages, sendMessage, requestSnapshot } = useGuessChat(channel, {
    userId: user?.id,
    displayName,
    currentDrawer: gameState.current_drawer,
  });

  usePencilSound(channel, isPlaying);

  useEffect(() => {
    if (channel && isPlaying) requestSnapshot();
  }, [channel, isPlaying, requestSnapshot]);

  const { announcement, myRevealedWord, handleGuess } = useCorrectGuess(
    channel,
    {
      roomId: room.id,
      userId: user?.id,
      displayName,
      currentDrawer: gameState.current_drawer,
      isDrawer,
      isPlaying,
    },
  );

  const secondsLeft = useCountdown(
    gameState.turn_started_at,
    TURN_DURATION,
    serverOffset,
  );

  useTimerSound(secondsLeft, isPlaying, gameState.turn_started_at);

  const roundEndSecondsLeft = useCountdown(
    gameState.round_end_started_at,
    ROUND_END_DURATION,
    serverOffset,
  );

  const { data: roundEndWord } = useQuery({
    queryKey: ["roundEndWord", room.id, gameState.round_number],
    queryFn: () => getRoundEndWord(room.id),
    enabled: gameState.status === "round_end",
  });

  const disabledReason = isDrawer
    ? "drawing"
    : gameState.status === "round_end"
      ? "round_end"
      : null;

  return (
    <>
      <CorrectGuessOverlay announcement={announcement} />

      <div className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-cols-1 grid-rows-[minmax(0,1.45fr)_minmax(150px,0.75fr)] gap-2.5 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-1 lg:gap-3">
        <div className="flex min-h-0 min-w-0 flex-col gap-2">
          <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 shadow-xs sm:gap-3 sm:px-4 sm:py-2">
            <div className="flex flex-col items-start justify-self-start">
              <span className="font-mono text-[0.6875rem] font-medium text-muted-foreground tabular-nums">
                Round {gameState.round_number}
              </span>
              <span
                className={
                  isDrawer
                    ? "text-xs font-medium text-primary"
                    : "text-xs font-medium text-foreground"
                }
              >
                {isDrawer ? "Drawing" : "Guessing"}
              </span>
            </div>

            <div className="min-w-0 justify-self-center">
              <WordDisplay
                isDrawer={isDrawer}
                word={myWord}
                wordLength={gameState.word_length}
                revealedLetters={revealedLetters}
                revealedWord={myRevealedWord}
              />
            </div>

            <div className="justify-self-end">
              <CountdownTimer secondsLeft={secondsLeft} />
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col">
            <DrawingCanvas
              isDrawer={isDrawer && gameState.status === "playing"}
              channel={channel}
              gameState={gameState}
            />
            {gameState.status === "round_end" && (
              <RoundEndOverlay
                word={roundEndWord}
                secondsLeft={roundEndSecondsLeft}
                roomId={room.id}
                currentUserId={user?.id}
                onlineUserIds={onlineUserIds}
              />
            )}
          </div>
        </div>

        <div className="min-h-0 w-full">
          <GuessChat
            onGuess={handleGuess}
            messages={messages}
            onSend={sendMessage}
            currentUserId={user?.id}
            disabledReason={disabledReason}
          />
        </div>
      </div>
    </>
  );
}
