import { cn } from "@/lib/utils";

type SpinnerProps = {
  /** pixel size of the ring */
  size?: number;
  className?: string;
  label?: string;
};

/**
 * Loading spinner built from the logo's "o": a lime ring with a dot that hops
 * around it. Used for all loading states and (larger) empty-state motifs.
 * Respects prefers-reduced-motion (animations are disabled globally there).
 */
export function HoppingDotSpinner({
  size = 40,
  className,
  label = "Loading",
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex", className)}
      style={{ width: size, height: size }}
    >
      <span className="relative block h-full w-full animate-ring-spin">
        {/* ring */}
        <svg viewBox="0 0 48 48" className="h-full w-full">
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="5"
          />
          <path
            d="M24 6 a18 18 0 0 1 18 18"
            fill="none"
            stroke="#c6ff3d"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* hopping dot rides the ring top */}
          <circle cx="42" cy="24" r="4" fill="#c6ff3d" className="animate-dot-hop" />
        </svg>
      </span>
    </span>
  );
}
