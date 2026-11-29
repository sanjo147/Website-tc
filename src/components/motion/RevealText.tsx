"use client";

import { useRef } from "react";
import { EASE_OUT, LINE_DURATION, LINE_STAGGER, MOTION_OK, ScrollTrigger, SplitText, gsap, useGSAP } from "./gsap";

type Tag = "h1" | "h2" | "h3" | "p";

/**
 * A headline whose lines rise from behind a mask as it scrolls into view.
 * The text is fully visible without JavaScript or with reduced motion, and the
 * split markup is reverted once the reveal has played.
 */
export function RevealText({
  as: Tag = "h2",
  children,
  className = "",
  delay = 0,
}: {
  as?: Tag;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, (context) => {
        const el = ref.current;
        if (!el) return;
        let split: SplitText | undefined;
        let cancelled = false;
        // fonts load asynchronously: build inside the context, and not at all if it was torn down meanwhile
        const build = context.add("build", () => {
          split = new SplitText(el, { type: "lines", mask: "lines", linesClass: "reveal-line" });
          gsap.from(split.lines, {
            yPercent: 105,
            duration: LINE_DURATION,
            ease: EASE_OUT,
            stagger: LINE_STAGGER,
            delay,
            scrollTrigger: { trigger: el, start: "top 88%", end: "top 40%", toggleActions: "play none none none" },
            onComplete: () => split?.revert(),
          });
          ScrollTrigger.refresh();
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
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
