import { cn } from "@/lib/utils";

export function BrandMark({
  size = "sm",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dimensions = {
    sm: "size-7 rounded-md",
    md: "size-9 rounded-lg",
    lg: "size-11 rounded-xl",
  }[size];

  const svgSize = {
    sm: "size-4",
    md: "size-5",
    lg: "size-6",
  }[size];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-border bg-card text-foreground shadow-2xs",
        dimensions,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={svgSize}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Open 270-degree canvas corner frame */}
        <path
          d="M11.5 4.25H6.5C5.26 4.25 4.25 5.26 4.25 6.5V17.5C4.25 18.74 5.26 19.75 6.5 19.75H17.5C18.74 19.75 19.75 18.74 19.75 17.5V12.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Minimalist hand-drawn ink curve inside canvas */}
        <path
          d="M8.25 15.75C9.6 12.9 11.75 12.1 13.75 13.4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* 45-degree geometric chisel stylus nib resting in the open corner */}
        <path
          d="M14.35 9.65L19.6 4.4L20.85 5.65L15.6 10.9L13.65 11.6L14.35 9.65Z"
          fill="var(--primary)"
        />
      </svg>
    </span>
  );
}
