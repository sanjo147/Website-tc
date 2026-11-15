"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { RIDGES } from "@/components/shared/LandscapeArt";

/**
 * Hero background.
 *
 * 1. When clips are configured they play muted and inline, one after another,
 *    with a slow crossfade between them, then loop back to the first.
 * 2. Visitors who prefer reduced motion get the still poster (or the illustrated
 *    landscape) instead. The video plays on phones as well.
 * 3. Without footage, an animated landscape is shown: layered hill ranges with
 *    slowly drifting mist and a gentle parallax on scroll.
 */
const HERO_LAYERS = ["#9db09e", "#73917c", "#4c705b", "#2c4d3b", "#16291f"];
const PARALLAX = [0.03, 0.055, 0.085, 0.12, 0.16];
const FADE_SECONDS = 1.6;

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function HeroBackdrop({
  videos,
  posterUrl,
  clipSeconds,
}: {
  videos: string[];
  posterUrl: string;
  clipSeconds: number;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playVideo = videos.length > 0 && !reducedMotion;

  // Two stacked <video> elements. One is visible; the other holds the next clip
  // ready to go, so the change is a crossfade rather than a cut.
  const firstRef = useRef<HTMLVideoElement>(null);
  const secondRef = useRef<HTMLVideoElement>(null);
  const [slots, setSlots] = useState<[number, number]>([0, videos.length > 1 ? 1 : 0]);
  const [active, setActive] = useState<0 | 1>(0);
  const [started, setStarted] = useState(false);
  const switching = useRef(false);

  const advance = useCallback(() => {
    if (videos.length < 2 || switching.current) return;
    switching.current = true;
    const next = active === 0 ? 1 : 0;
    const nextVideo = (next === 0 ? firstRef : secondRef).current;
    if (nextVideo) {
      nextVideo.currentTime = 0;
      void nextVideo.play().catch(() => undefined);
    }
    setActive(next);
    // once the fade has finished, load the clip after next into the hidden slot
    window.setTimeout(() => {
      setSlots((current) => {
        const upcoming = (current[next] + 1) % videos.length;
        return next === 0 ? [current[0], upcoming] : [upcoming, current[1]];
      });
      switching.current = false;
    }, FADE_SECONDS * 1000 + 200);
  }, [active, videos.length]);

  const onTimeUpdate = (slot: 0 | 1) => (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (slot !== active) return;
    const v = e.currentTarget;
    // the first clip can begin before the page is interactive, so "playing" may be missed
    if (!started && v.currentTime > 0) setStarted(true);
    const limit = Math.min(clipSeconds, (v.duration || clipSeconds) - FADE_SECONDS);
    if (v.currentTime >= limit) advance();
  };

  // gentle parallax for the illustrated scene
  const showScene = !playVideo || !started;
  useEffect(() => {
    const el = sceneRef.current;
    if (!el || reducedMotion || playVideo) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      el.style.setProperty("--scroll", String(Math.min(window.scrollY, window.innerHeight)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reducedMotion, playVideo]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-forest-900" aria-hidden="true">
      {showScene && !posterUrl && (
        <div ref={sceneRef} className="absolute inset-0" style={{ ["--scroll" as string]: "0" }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #5f7b6e 0%, #a9b9a5 48%, #e0dcc3 78%)" }} />
          <div
            className="absolute left-[58%] top-[30%] h-[46vmax] w-[46vmax] -translate-x-1/2 animate-glow rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,244,214,0.85) 0%, rgba(255,244,214,0) 62%)" }}
          />
          {RIDGES.map((d, i) => (
            <div key={i} className="absolute inset-0">
              <div
                className="absolute -inset-x-[4%] -bottom-[6%] top-0 will-change-transform"
                style={{ transform: `translate3d(0, calc(var(--scroll) * ${PARALLAX[i]}px), 0)` }}
              >
                <svg viewBox="0 0 720 400" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
                  <path d={d} fill={HERO_LAYERS[i]} />
                </svg>
              </div>
              {i < 4 && (
                <div
                  className={`absolute -inset-x-[20%] h-[26%] ${i % 2 === 0 ? "animate-mist-slow" : "animate-mist"}`}
                  style={{
                    top: `${50 + i * 9}%`,
                    background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,255,255,${0.5 - i * 0.07}) 0%, rgba(255,255,255,0) 100%)`,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {posterUrl && showScene && (
        // eslint-disable-next-line @next/next/no-img-element -- poster may be any configured URL
        <img src={posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      )}

      {playVideo &&
        ([0, 1] as const).map((slot) => {
          // with a single clip only the first slot is used, and it simply loops
          if (slot === 1 && videos.length < 2) return null;
          const src = videos[slots[slot]];
          return (
            <video
              key={slot}
              ref={slot === 0 ? firstRef : secondRef}
              src={src}
              className="absolute inset-0 h-full w-full object-cover transition-opacity ease-linear"
              style={{ opacity: slot === active && started ? 1 : 0, transitionDuration: `${FADE_SECONDS}s` }}
              // only the very first clip starts by itself; later clips are started by advance()
              autoPlay={slot === 0 && !started}
              muted
              loop={videos.length < 2}
              playsInline
              preload="auto"
              disablePictureInPicture
              onPlaying={slot === 0 ? () => setStarted(true) : undefined}
              onTimeUpdate={onTimeUpdate(slot)}
              onEnded={slot === active ? advance : undefined}
            />
          );
        })}

      {/* subtle cinematic overlay so the headline stays readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950/60 via-forest-950/25 to-forest-950/65" />
    </div>
  );
}
