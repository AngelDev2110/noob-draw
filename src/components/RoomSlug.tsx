import { useEffect, useRef, useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { buildRoomInviteUrl } from "@/utils/rooms";

export function RoomSlug({ slug }: { slug: string }) {
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function copyValue(value: string, type: "code" | "link") {
    navigator.clipboard.writeText(value);
    setCopiedType(type);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setCopiedType(null), 2000);
  }

  const inviteUrl = buildRoomInviteUrl(
    slug,
    window.location.origin,
    import.meta.env.BASE_URL,
  );

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          Invite code
        </span>
        {copiedType && (
          <span role="status" className="text-xs font-medium text-success">
            {copiedType === "link" ? "Invite link copied" : "Code copied"}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 p-1.5">
        <span className="min-w-0 flex-1 truncate px-2 font-mono text-sm font-medium tracking-[0.14em] text-foreground select-all">
          {slug}
        </span>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              className="shrink-0 text-muted-foreground hover:text-foreground"
              onClick={() => copyValue(slug, "code")}
              aria-label="Copy room code"
            >
              {copiedType === "code" ? (
                <Check className="size-3.5 text-success" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Copy code</TooltipContent>
        </Tooltip>

        <Button
          type="button"
          size="sm"
          variant="outline"
          className="shrink-0 border-border"
          onClick={() => copyValue(inviteUrl, "link")}
          aria-label="Copy invite link"
        >
          {copiedType === "link" ? (
            <>
              <Check className="size-3.5 text-success" />
              Copied
            </>
          ) : (
            <>
              <Link2 className="size-3.5" />
              Copy link
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
