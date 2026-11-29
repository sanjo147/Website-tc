"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "./gsap";

/**
 * A row of panels that scrolls sideways while the section is pinned (wide
 * screens, motion allowed). Everywhere else it is a plain swipeable row with
 * scroll snapping, so nothing depends on the animation.
 */
export function HorizontalGallery({
  header,
  children,
  className = "",
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const view = viewport.current;
        const row = track.current;
        if (!view || !row) return;
        const distance = () => Math.max(0, row.scrollWidth - view.clientWidth);

        gsap.set(view, { overflow: "hidden" });
        gsap.to(row, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        // images arriving late change the row's width
        const refresh = () => ScrollTrigger.refresh();
        row.querySelectorAll("img").forEach((img) => img.addEventListener("load", refresh, { once: true }));
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} className={`flex flex-col justify-center overflow-hidden lg:min-h-svh ${className}`}>
      {header}
      <div ref={viewport} className="mt-12 snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:none] lg:mt-14">
        <div ref={track} className="flex w-max gap-5 px-5 sm:px-8 lg:gap-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {children}
        </div>
      </div>
    </section>
  );
}
