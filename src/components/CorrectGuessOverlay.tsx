import { useEffect, useState, useRef } from "react";
import confetti from "canvas-confetti";
import { CheckCircle2 } from "lucide-react";
import { prefersReducedMotion } from "@/utils/motion";
import { cn } from "@/lib/utils";

type Announcement = {
  id: string;
  displayName: string;
  points: number;
  drawerPoints: number;
};

export function CorrectGuessOverlay({
  announcement,
}: {
  announcement: Announcement | null;
}) {
  const [visible, setVisible] = useState(false);
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    if (!announcement || announcement.id === lastId.current) return;
    lastId.current = announcement.id;

    setVisible(true);
    if (!prefersReducedMotion()) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.45 },
        zIndex: 100,
      });
    }

    const timer = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(timer);
  }, [announcement]);

  if (!announcement) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center gap-2 rounded-2xl border border-border bg-popover/95 px-6 py-4 text-center shadow-lg backdrop-blur-md transition-transform duration-200",
          visible ? "scale-100" : "scale-95",
        )}
      >
        <div className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-foreground">
          <CheckCircle2 className="size-4 text-success" />
          <span>{announcement.displayName} guessed the word</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs font-semibold tabular-nums">
          <span className="rounded-sm bg-success/12 px-2 py-0.5 text-success">
            +{announcement.points} pts
          </span>
          {announcement.drawerPoints > 0 && (
            <span className="rounded-sm border border-border bg-muted/60 px-2 py-0.5 text-muted-foreground">
              Drawer +{announcement.drawerPoints} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
