"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "./gsap";

/**
 * A clipped frame whose contents drift slower than the page as it scrolls.
 * The inner layer is oversized so the drift never shows an edge.
 */
export function Parallax({
  children,
  className = "",
  strength = 12,
}: {
  children: React.ReactNode;
  className?: string;
  /** Drift in percent of the frame height. */
  strength?: number;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          layer.current,
          { yPercent: -strength / 2 },
          {
            yPercent: strength / 2,
            ease: "none",
            scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div ref={layer} className="absolute inset-x-0 will-change-transform" style={{ top: `-${strength}%`, bottom: `-${strength}%` }}>
        {children}
      </div>
    </div>
  );
}
