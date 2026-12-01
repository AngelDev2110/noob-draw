import { useRef, useState, useEffect, useCallback } from "react";
import { Eraser, Pencil, Trash2 } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useCanvasSync } from "@/hooks/useCanvasSync";
import type { getGameState } from "@/services/game";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { cn } from "@/lib/utils";

const COLORS = [
  { value: "#171717", name: "Ink" },
  { value: "#dc2626", name: "Red" },
  { value: "#ea580c", name: "Orange" },
  { value: "#d97706", name: "Amber" },
  { value: "#16a34a", name: "Green" },
  { value: "#2563eb", name: "Blue" },
  { value: "#7c3aed", name: "Violet" },
  { value: "#db2777", name: "Pink" },
];

const WIDTHS = [
  { value: 3, label: "Thin" },
  { value: 6, label: "Medium" },
  { value: 12, label: "Thick" },
];

const ERASER_WIDTH = 24;

function applyStrokeStyle(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.lineWidth = stroke.width;
  if (stroke.tool === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)";
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = stroke.color;
  }
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  w: number,
  h: number,
) {
  if (!stroke.points || stroke.points.length < 2) return;
  applyStrokeStyle(ctx, stroke);
  ctx.beginPath();
  const first = stroke.points[0];
  ctx.moveTo(first.x * w, first.y * h);
  for (const p of stroke.points.slice(1)) {
    ctx.lineTo(p.x * w, p.y * h);
  }
  ctx.stroke();
}

export function DrawingCanvas({
  isDrawer,
  channel,
  gameState,
}: {
  isDrawer: boolean;
  channel: RealtimeChannel | null;
  gameState: Awaited<ReturnType<typeof getGameState>>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentStroke = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const remoteStroke = useRef<Stroke | null>(null);

  const canvasSync = useCanvasSync(channel, {
    onRemoteBatch: (meta, points) => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;

      if (!remoteStroke.current) {
        remoteStroke.current = { ...meta, points: [...points] };
      } else {
        remoteStroke.current.points.push(...points);
      }

      const all = remoteStroke.current.points;
      applyStrokeStyle(ctx, remoteStroke.current);
      ctx.beginPath();
      const startIdx = Math.max(1, all.length - points.length);
      ctx.moveTo(
        all[startIdx - 1].x * canvas.width,
        all[startIdx - 1].y * canvas.height,
      );
      for (let i = startIdx; i < all.length; i++) {
        ctx.lineTo(all[i].x * canvas.width, all[i].y * canvas.height);
      }
      ctx.stroke();
    },
    onRemoteStrokeEnd: () => {
      if (!remoteStroke.current) return;
      const finished = remoteStroke.current;
      remoteStroke.current = null;
      setStrokes((prev) => [...prev, finished]);
    },
    onRemoteClear: () => {
      remoteStroke.current = null;
      setStrokes([]);
    },
    onSnapshotRequest: () => {
      if (isDrawer) canvasSync.sendSnapshot(strokesRef.current);
    },
    onSnapshot: (incoming) => {
      if (!isDrawer) setStrokes(incoming);
    },
  });

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0].value);
  const [width, setWidth] = useState(WIDTHS[1].value);

  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  // Wipe the board when the turn (drawer) changes. DrawingCanvas isn't
  // remounted between turns, so the previous drawing must be cleared explicitly.
  const prevDrawer = useRef(gameState.current_drawer);
  useEffect(() => {
    if (prevDrawer.current !== gameState.current_drawer) {
      prevDrawer.current = gameState.current_drawer;
      currentStroke.current = null;
      remoteStroke.current = null;
      setStrokes([]);
    }
  }, [gameState.current_drawer]);

  function getNormalizedPoint(
    event: React.PointerEvent<HTMLCanvasElement>,
  ): Point {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  }

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const stroke of strokesRef.current) {
      drawStroke(ctx, stroke, canvas.width, canvas.height);
    }

    if (remoteStroke.current) {
      drawStroke(ctx, remoteStroke.current, canvas.width, canvas.height);
    }
  }, []);

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getNormalizedPoint(event);
    const meta = {
      tool,
      color,
      width: tool === "eraser" ? ERASER_WIDTH : width,
    };
    currentStroke.current = { ...meta, points: [point] };
    canvasSync.startBroadcastStroke(meta);
    canvasSync.addBroadcastPoint(point);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const stroke = currentStroke.current;
    if (!stroke) return;
    const point = getNormalizedPoint(event);
    const prev = stroke.points[stroke.points.length - 1];
    stroke.points.push(point);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    applyStrokeStyle(ctx, stroke);
    ctx.beginPath();
    ctx.moveTo(prev.x * canvas.width, prev.y * canvas.height);
    ctx.lineTo(point.x * canvas.width, point.y * canvas.height);
    ctx.stroke();

    canvasSync.addBroadcastPoint(point);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const stroke = currentStroke.current;
    if (!stroke) return;
    currentStroke.current = null;
    setStrokes((prev) => [...prev, stroke]);

    canvasSync.endBroadcastStroke();
  }

  function handleClearAll() {
    currentStroke.current = null;
    setStrokes([]);
    canvasSync.broadcastClear();
  }

  useEffect(() => {
    redrawAll();
  }, [strokes, redrawAll]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      redrawAll();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [redrawAll]);

  useEffect(() => {
    if (channel && !isDrawer && gameState?.status === "playing") {
      canvasSync.requestSnapshot();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel, isDrawer, gameState?.status]);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-2">
      <div className="canvas-stage flex min-h-0 flex-1 items-center justify-center">
        <div className="canvas-frame rounded-xl border border-border bg-card p-1.5 shadow-xs">
          <div className="h-full w-full overflow-hidden rounded-md border border-border/75 bg-white">
            <canvas
              ref={canvasRef}
              className={cn(
                "h-full w-full touch-none bg-white",
                isDrawer && "cursor-crosshair",
              )}
              onPointerDown={isDrawer ? handlePointerDown : undefined}
              onPointerMove={isDrawer ? handlePointerMove : undefined}
              onPointerUp={isDrawer ? handlePointerUp : undefined}
              onPointerCancel={isDrawer ? handlePointerUp : undefined}
            />
          </div>
        </div>
      </div>

      {isDrawer && (
        <div
          role="toolbar"
          aria-label="Drawing tools"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-1.5 shadow-xs"
        >
          <div
            role="group"
            aria-label="Colors"
            className="flex items-center gap-2 px-1.5 py-1"
          >
            {COLORS.map(({ value, name }) => {
              const isSelected = color === value && tool === "pen";
              return (
                <Tooltip key={value}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => {
                        setColor(value);
                        setTool("pen");
                      }}
                      aria-label={`Color ${name}`}
                      aria-pressed={isSelected}
                      className={cn(
                        "size-7 cursor-pointer rounded-full transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                        isSelected
                          ? "scale-105 ring-2 ring-foreground ring-offset-2 ring-offset-card"
                          : "border border-black/15 hover:scale-110 dark:border-white/25",
                      )}
                      style={{ backgroundColor: value }}
                    />
                  </TooltipTrigger>
                  <TooltipContent>{name}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Stroke width"
              className="inline-flex items-center gap-0.5 rounded-md bg-muted p-0.5"
            >
              {WIDTHS.map(({ value, label }) => {
                const isSelected = width === value && tool === "pen";
                return (
                  <Tooltip key={value}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => {
                          setWidth(value);
                          setTool("pen");
                        }}
                        aria-label={`${label} stroke`}
                        aria-pressed={isSelected}
                        className={cn(
                          "flex size-8 cursor-pointer items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                          isSelected
                            ? "bg-card text-foreground shadow-2xs"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <span
                          className="rounded-full bg-current"
                          style={{ width: value + 2, height: value + 2 }}
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Tools"
              className="inline-flex items-center gap-0.5 rounded-md bg-muted p-0.5"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setTool("pen")}
                    aria-label="Pen tool"
                    aria-pressed={tool === "pen"}
                    className={cn(
                      "flex size-8 cursor-pointer items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                      tool === "pen"
                        ? "bg-card text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Pencil className="size-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Pen</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setTool("eraser")}
                    aria-label="Eraser tool"
                    aria-pressed={tool === "eraser"}
                    className={cn(
                      "flex size-8 cursor-pointer items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                      tool === "eraser"
                        ? "bg-card text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Eraser className="size-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Eraser</TooltipContent>
              </Tooltip>
            </div>

            <AlertDialog>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="destructive-ghost"
                      aria-label="Clear drawing"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Clear canvas</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear the entire drawing?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes all strokes on the canvas and cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll}>
                    Clear canvas
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </div>
  );
}
