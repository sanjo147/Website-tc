"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Registered once, at module scope, for every motion component.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Shared motion vocabulary, so every reveal on the site moves the same way. */
export const EASE_OUT = "power4.out";
export const LINE_DURATION = 1.1;
export const LINE_STAGGER = 0.09;
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
