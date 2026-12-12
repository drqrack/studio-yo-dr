"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Fade = "left" | "bottom" | "radial";

type VideoBackdropProps = {
  /** Video sources; the browser picks the first it can play. */
  webm?: string;
  mp4?: string;
  /** Still frame shown before playback / when motion is reduced. */
  poster?: string;
  /** Direction of the dark fade that keeps foreground text readable. */
  fade?: Fade;
  /** Base opacity of the video behind the fade. */
  opacity?: number;
  className?: string;
};

const FADES: Record<Fade, string> = {
  left: "bg-gradient-to-r from-background via-background/85 to-background/40",
  bottom: "bg-gradient-to-t from-background via-background/80 to-background/30",
  radial:
    "bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(var(--background))_78%)]",
};

/**
 * Looping brand video rendered full-bleed behind a dark fade. Place inside a
 * `relative` container. Decorative (muted, aria-hidden). Honors
 * `prefers-reduced-motion`: the video is paused and only the poster shows.
 */
export function VideoBackdrop({
  webm = "/brand/yo-dr-hero-loop.webm",
  mp4 = "/brand/yo-dr-hero-loop.mp4",
  poster,
  fade = "left",
  opacity = 0.5,
  className,
}: VideoBackdropProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const apply = () => {
      if (media.matches) {
        video.pause();
      } else {
        // play() can reject if autoplay is blocked; ignore.
        void video.play().catch(() => {});
      }
    };

    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={poster}
        className="h-full w-full object-contain object-center"
        style={{ opacity }}
      >
        <source src={webm} type="video/webm" />
        <source src={mp4} type="video/mp4" />
      </video>
      <div className={cn("absolute inset-0", FADES[fade])} />
    </div>
  );
}
