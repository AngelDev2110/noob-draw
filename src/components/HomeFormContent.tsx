import type { User } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, Plus } from "lucide-react";
import { CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Field, FieldDescription, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { UsernameField } from "./UsernameField";
import {
  createRoomSlug,
  isValidRoomSlug,
  parseRoomSlugInput,
  ROOM_SLUG_LENGTH,
} from "@/utils/rooms";
import { createRoomWithHost } from "@/services/rooms";

export function HomeFormContent({ user }: { user: User | null }) {
  const navigate = useNavigate();
  const [joinInput, setJoinInput] = useState("");

  const displayName = user?.user_metadata?.display_name as string | undefined;

  const createRoomMutation = useMutation({
    mutationFn: async () => {
      const slug = createRoomSlug();
      await createRoomWithHost(slug);
      return slug;
    },
    onSuccess: (slug) => {
      navigate({ to: "/rooms/$slug", params: { slug } });
    },
  });

  const parsedSlug = parseRoomSlugInput(joinInput);
  const canJoin = isValidRoomSlug(joinInput) && Boolean(displayName);
  const isPastedUrl =
    joinInput.includes("/") && parsedSlug.length === ROOM_SLUG_LENGTH;

  function handleJoinSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canJoin) return;
    navigate({ to: "/rooms/$slug", params: { slug: parsedSlug } });
  }

  return (
    <>
      <CardHeader className="border-b border-border pb-4">
        {displayName ? (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Playing as</p>
              <CardTitle className="truncate font-mono text-sm font-medium tracking-normal">
                {displayName}
              </CardTitle>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" />
              Guest
            </span>
          </div>
        ) : (
          <>
            <CardTitle>Choose a nickname</CardTitle>
            <CardDescription>
              Set a display name before creating or joining a room.
            </CardDescription>
          </>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <UsernameField />

        <div className="flex flex-col gap-1.5">
          <Button
            type="button"
            size="lg"
            onClick={() => createRoomMutation.mutate()}
            disabled={createRoomMutation.isPending || !displayName}
            className="w-full"
          >
            {createRoomMutation.isPending ? (
              <>
                <LoaderCircle className="animate-spin" />
                Creating room...
              </>
            ) : (
              <>
                <Plus />
                Create room
              </>
            )}
          </Button>
          {createRoomMutation.isError && (
            <p role="alert" className="text-xs text-destructive">
              {createRoomMutation.error.message ||
                "Couldn't create a room. Please try again."}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">
            or join existing
          </span>
          <Separator className="flex-1" />
        </div>

        <form onSubmit={handleJoinSubmit} noValidate>
          <Field>
            <FieldLabel htmlFor="join-room">Room code or link</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="join-room"
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. 1a2b3c4d"
                className="font-mono tracking-wide"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
              />
              <Button
                type="submit"
                variant="secondary"
                disabled={!canJoin}
                aria-label="Join room"
              >
                Join
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
            {isPastedUrl ? (
              <FieldDescription className="text-xs">
                Code detected:{" "}
                <span className="font-mono font-medium text-foreground">
                  {parsedSlug}
                </span>
              </FieldDescription>
            ) : (
              joinInput.trim().length > 0 &&
              !isValidRoomSlug(joinInput) && (
                <FieldDescription className="text-xs">
                  Enter an {ROOM_SLUG_LENGTH}-character code or paste a room
                  link.
                </FieldDescription>
              )
            )}
          </Field>
        </form>
      </CardContent>
    </>
  );
}
