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
        <path
          d="M4.5 16.75C7.2 12.1 9.6 7.25 12.1 7.25C14.3 7.25 13.6 14.5 15.85 14.5C17.25 14.5 18.4 12.15 19.5 9.75"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="6.25" r="1.75" fill="var(--primary)" />
      </svg>
    </span>
  );
}
