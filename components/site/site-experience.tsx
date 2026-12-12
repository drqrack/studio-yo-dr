"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { HoppingDotSpinner } from "@/components/brand/hopping-dot-spinner";

/** How often the homepage beat replays, in ms. */
const HOME_LOOP_MS = 2 * 60 * 1000;
/** How long the loading overlay stays up on navigation, in ms. */
const TRANSITION_MS = 1800;
const SOUND_PREF_KEY = "yodr:sound";

/**
 * Site-wide audio + navigation experience (client-only):
 *  - `DrCrackOnTheTrack.mp3` plays on the homepage and replays every 2 minutes.
 *  - `YoDr_tag.wav` plays on each page navigation, under a short loading overlay.
 *  - A mute toggle (bottom-right) lets people silence it; the choice is saved.
 *
 * Browsers block audio until the user interacts with the page, so playback is
 * "armed" on the first click/tap/key and only then begins.
 */
export function SiteExperience() {
  const pathname = usePathname();

  const trackRef = useRef<HTMLAudioElement>(null); // the beat
  const tagRef = useRef<HTMLAudioElement>(null); // the brand sting
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armedRef = useRef(false);
  const mutedRef = useRef(false);
  const firstRenderRef = useRef(true);

  const [muted, setMuted] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const playTrack = useCallback(() => {
    const el = trackRef.current;
    if (!el || mutedRef.current || !armedRef.current) return;
    el.currentTime = 0;
    void el.play().catch(() => {});
  }, []);

  const playTag = useCallback(() => {
    const el = tagRef.current;
    if (!el || mutedRef.current || !armedRef.current) return;
    el.currentTime = 0;
    void el.play().catch(() => {});
  }, []);

  const stopHomeLoop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    const el = trackRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  }, []);

  // Start/stop the homepage beat loop based on the current path + state.
  const syncForPath = useCallback(
    (path: string, { playNow }: { playNow: boolean }) => {
      const onHome = path === "/";
      if (onHome && !mutedRef.current && armedRef.current) {
        if (playNow) playTrack();
        if (!intervalRef.current) {
          intervalRef.current = setInterval(playTrack, HOME_LOOP_MS);
        }
      } else {
        stopHomeLoop();
      }
    },
    [playTrack, stopHomeLoop],
  );

  // One-time setup: restore the saved preference and arm audio on first gesture.
  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? window.localStorage.getItem(SOUND_PREF_KEY)
        : null;
    if (saved === "off") {
      setMuted(true);
      mutedRef.current = true;
    }

    const arm = () => {
      if (armedRef.current) return;
      armedRef.current = true;
      // Kick off whatever the current path wants now that we're allowed to play.
      syncForPath(window.location.pathname, { playNow: true });
    };
    const opts = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", arm, opts);
    window.addEventListener("keydown", arm, opts);
    window.addEventListener("touchstart", arm, opts);

    return () => {
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      window.removeEventListener("touchstart", arm);
      stopHomeLoop();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to navigation: loading overlay + brand sting, and (re)sync the loop.
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      // No overlay on the very first load; just set up the home loop.
      syncForPath(pathname, { playNow: true });
      return;
    }

    // A real navigation happened.
    setTransitioning(true);
    playTag();
    syncForPath(pathname, { playNow: pathname === "/" });

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setTransitioning(false), TRANSITION_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      armedRef.current = true; // the click itself is a valid gesture
      if (typeof window !== "undefined") {
        window.localStorage.setItem(SOUND_PREF_KEY, next ? "off" : "on");
      }
      if (next) {
        stopHomeLoop();
        tagRef.current?.pause();
      } else {
        syncForPath(window.location.pathname, { playNow: true });
      }
      return next;
    });
  }, [stopHomeLoop, syncForPath]);

  return (
    <>
      {/* Decorative audio — never part of the tab order. */}
      <audio ref={trackRef} src="/brand/DrCrackOnTheTrack.mp3" preload="auto" />
      <audio ref={tagRef} src="/brand/YoDr_tag.wav" preload="auto" />

      {/* Loading overlay shown briefly on each navigation. */}
      <div
        aria-hidden={!transitioning}
        className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-background transition-opacity duration-500 ${
          transitioning
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <Logo animated className="h-10 w-auto" />
        <HoppingDotSpinner size={48} />
      </div>

      {/* Mute / unmute control. */}
      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        title={muted ? "Turn sound on" : "Turn sound off"}
        className="fixed bottom-5 right-5 z-[90] flex size-11 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-lg shadow-black/40 backdrop-blur transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {muted ? (
          <VolumeX className="size-5" />
        ) : (
          <Volume2 className="size-5" />
        )}
      </button>
    </>
  );
}
