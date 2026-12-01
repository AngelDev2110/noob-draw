import { cn } from "@/lib/utils";

export function LoaderBar({
  isLoading,
  className,
}: {
  isLoading: boolean;
  className?: string;
}) {
  return (
    <div
      role={isLoading ? "progressbar" : undefined}
      aria-busy={isLoading || undefined}
      aria-hidden={!isLoading}
      className={cn(
        "h-0.5 w-full overflow-hidden rounded-full bg-muted transition-opacity duration-200",
        isLoading ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      <div className="h-full w-2/5 rounded-full bg-primary animate-loading" />
    </div>
  );
}
