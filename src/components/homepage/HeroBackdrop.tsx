"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { RIDGES } from "@/components/shared/LandscapeArt";

/**
 * Hero background.
 *
 * 1. If licensed footage is configured (NEXT_PUBLIC_HERO_VIDEO_URL) it plays muted,
 *    looped and inline on larger screens. Phones and visitors who prefer reduced
 *    motion get the still poster instead, which also saves mobile data.
 * 2. Without footage, an animated landscape is shown: layered hill ranges with
 *    slowly drifting mist and a gentle parallax on scroll. No unrelated stock video.
 */
const HERO_LAYERS = ["#9db09e", "#73917c", "#4c705b", "#2c4d3b", "#16291f"];
const PARALLAX = [0.03, 0.055, 0.085, 0.12, 0.16];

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

export function HeroBackdrop({ videoUrl, posterUrl }: { videoUrl: string; posterUrl: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const isLargeScreen = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playVideo = Boolean(videoUrl) && isLargeScreen && !reducedMotion;
  const showScene = !posterUrl && !playVideo;

  // gentle parallax: each hill range moves a little slower than the one in front
  useEffect(() => {
    const el = sceneRef.current;
    if (!el || reducedMotion || !showScene) return;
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
  }, [reducedMotion, showScene]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-forest-900" aria-hidden="true">
      {showScene && (
        <div ref={sceneRef} className="absolute inset-0" style={{ ["--scroll" as string]: "0" }}>
          {/* sky */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #5f7b6e 0%, #a9b9a5 48%, #e0dcc3 78%)" }} />
          {/* low morning sun behind the ridges */}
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
              {/* a band of mist resting in the valley behind the next ridge */}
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

      {posterUrl && !playVideo && (
        // eslint-disable-next-line @next/next/no-img-element -- poster may be any configured URL
        <img src={posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      )}

      {playVideo && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterUrl || undefined}
          disablePictureInPicture
        >
          <source src={videoUrl} type={videoUrl.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4"} />
        </video>
      )}

      {/* subtle cinematic overlay so the headline stays readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950/60 via-forest-950/25 to-forest-950/65" />
    </div>
  );
}
