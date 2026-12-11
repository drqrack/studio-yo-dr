import { cn } from "@/lib/utils";

type LogoProps = {
  /** "dark" = lime + white (on dark bg). "light" = green + ink (on white). */
  tone?: "dark" | "light";
  /** Animate the "o" dot hopping. Respects prefers-reduced-motion via CSS. */
  animated?: boolean;
  className?: string;
  title?: string;
};

/**
 * yo Dr. wordmark. The "o" is a ring with a dot; the dot can hop (the brand
 * motif reused for spinners and empty states).
 */
export function Logo({
  tone = "dark",
  animated = false,
  className,
  title = "yo Dr.",
}: LogoProps) {
  const accent = tone === "dark" ? "#c6ff3d" : "#5f9400";
  const ink = tone === "dark" ? "#ffffff" : "#0b0b0d";

  return (
    <svg
      viewBox="0 0 264 150"
      role="img"
      aria-label={title}
      className={cn("h-8 w-auto", className)}
    >
      <title>{title}</title>
      <g
        transform="translate(30,12)"
        fill="none"
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g stroke={accent}>
          <path d="M0 40 L22 84" />
          <path d="M44 40 L22 84 L8 118" />
          <circle cx="72" cy="70" r="30" />
          <circle
            cx="72"
            cy="70"
            r="5"
            fill={accent}
            stroke="none"
            className={animated ? "origin-center animate-dot-hop" : undefined}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
        <g stroke={ink}>
          <path d="M113 10 V100 H125 A45 45 0 0 0 125 10 Z" />
          <path d="M180 40 V100" />
          <path d="M180 70 C180 52 194 40 214 40" />
        </g>
        <circle cx="203" cy="97" r="7.5" fill={ink} stroke="none" />
      </g>
    </svg>
  );
}
