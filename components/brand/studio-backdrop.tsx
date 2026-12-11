import Image from "next/image";
import { cn } from "@/lib/utils";

type Fade = "left" | "bottom" | "radial";

type StudioBackdropProps = {
  /** Brand illustration to use as the backdrop (already dark-on-lime art). */
  image?: string;
  /** Direction of the dark fade that keeps foreground text readable. */
  fade?: Fade;
  /** Base opacity of the image behind the fade. */
  opacity?: number;
  priority?: boolean;
  className?: string;
};

const FADES: Record<Fade, string> = {
  left: "bg-gradient-to-r from-background via-background/85 to-background/40",
  bottom: "bg-gradient-to-t from-background via-background/80 to-background/30",
  radial:
    "bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background))_78%)]",
};

/**
 * Brand illustration rendered full-bleed behind a dark fade. Place inside a
 * `relative` container. The brand art is already dark, so (unlike a photo) it
 * is NOT inverted — just dimmed and faded under the content.
 */
export function StudioBackdrop({
  image = "/brand/04-vocal-booth-recording.png",
  fade = "left",
  opacity = 0.45,
  priority = false,
  className,
}: StudioBackdropProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <Image
        src={image}
        alt=""
        fill
        priority={priority}
        sizes="100vw"
        className="object-cover"
        style={{ opacity }}
      />
      <div className={cn("absolute inset-0", FADES[fade])} />
    </div>
  );
}
