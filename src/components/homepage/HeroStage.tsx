"use client";

import { useRef } from "react";
import { EASE_OUT, MOTION_OK, SplitText, gsap, useGSAP } from "@/components/motion/gsap";

/**
 * The one orchestrated moment of the homepage.
 *
 * On load the footage opens from a narrow window to full bleed – like mist
 * lifting off a valley – while the headline rises line by line. As the visitor
 * scrolls away, the footage settles deeper and the words drift up and out.
 *
 * Targets are marked with data attributes on server-rendered children:
 *   data-hero-media  the footage frame
 *   data-hero-title  the headline
 *   data-hero-fade   supporting elements that follow the headline
 */
export function HeroStage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const stage = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const root = stage.current;
        const title = root?.querySelector<HTMLElement>("[data-hero-title]");
        if (!root || !title) return;
        let split: SplitText | undefined;
        let cancelled = false;

        // fonts load asynchronously: build inside the context, and not at all if it was torn down meanwhile
        const build = context.add("build", () => {
          split = new SplitText(title, { type: "lines", mask: "lines", linesClass: "reveal-line" });
          gsap.set([title, "[data-hero-fade]", "[data-hero-media]"], { visibility: "visible" });

          gsap
            .timeline({ defaults: { ease: EASE_OUT } })
            .fromTo(
              "[data-hero-media]",
              { clipPath: "inset(22% 34% 22% 34%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 2, ease: "expo.inOut" },
            )
            .fromTo("[data-hero-media] > *", { scale: 1.25 }, { scale: 1, duration: 2.4, ease: "expo.out" }, 0)
            .from(split.lines, { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.9)
            .from("[data-hero-fade]", { autoAlpha: 0, y: 18, duration: 1, stagger: 0.12 }, 1.4)
            .add(() => split?.revert());

          // leaving the hero: footage sinks back, words drift up and dim
          gsap.to("[data-hero-copy]", {
            yPercent: -18,
            autoAlpha: 0.15,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.5 },
          });
          gsap.to("[data-hero-media]", {
            scale: 0.94,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.5 },
          });
        });
        void document.fonts.ready.then(() => {
          if (!cancelled) build();
        });

        return () => {
          cancelled = true;
          split?.revert();
        };
      });
    },
    { scope: stage },
  );

  return (
    <section ref={stage} className={className}>
      {children}
    </section>
  );
}
