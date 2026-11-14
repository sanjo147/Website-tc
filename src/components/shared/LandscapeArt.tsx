import { useId } from "react";

/**
 * Tonal landscape illustration in the brand palette.
 * Used wherever a photograph has not been uploaded yet, so the site never
 * shows unrelated stock imagery or an empty grey box.
 */
export type LandscapePalette = "mist" | "forest" | "dawn" | "dusk" | "olive";

const PALETTES: Record<LandscapePalette, { sky: [string, string]; glow: string; layers: string[] }> = {
  mist: { sky: ["#d6dfd0", "#f1ead8"], glow: "#fbf3dc", layers: ["#b3c1ab", "#8aa38d", "#5d7f69", "#365846", "#1f3a2c"] },
  forest: { sky: ["#c5d3c2", "#e4e4ce"], glow: "#f4efd6", layers: ["#93ab93", "#648569", "#3f6a54", "#274a39", "#162a20"] },
  dawn: { sky: ["#ecdcbd", "#f7efde"], glow: "#fff4d6", layers: ["#d3c5a8", "#b7bb97", "#7f8659", "#585f3a", "#2c3724"] },
  dusk: { sky: ["#d6c8b0", "#ebe0cc"], glow: "#f3e2c3", layers: ["#b9a88c", "#957352", "#6e6247", "#3d4a37", "#1b3024"] },
  olive: { sky: ["#dde0c8", "#f2eedc"], glow: "#f8f1d8", layers: ["#c0c5a3", "#9aa277", "#6b7248", "#46502f", "#232d1d"] },
};

export const RIDGES = [
  "M0 250 C 60 228 110 212 170 222 S 280 190 350 206 S 460 172 530 194 S 650 178 720 198 V400 H0 Z",
  "M0 286 C 70 264 130 248 190 264 S 300 232 380 254 S 500 226 570 248 S 670 238 720 248 V400 H0 Z",
  "M0 322 C 80 296 150 290 220 306 S 350 274 430 300 S 560 280 630 296 S 700 290 720 292 V400 H0 Z",
  "M0 352 C 90 326 170 332 250 342 S 400 316 480 336 S 620 322 720 332 V400 H0 Z",
  "M0 380 C 100 356 190 366 280 372 S 440 350 530 368 S 660 358 720 364 V400 H0 Z",
];

const PALETTE_ORDER: LandscapePalette[] = ["mist", "forest", "dawn", "olive", "dusk"];

/** Stable palette choice from any string (e.g. a resort code), so cards differ but never flicker. */
export function paletteFor(seed: string): LandscapePalette {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTE_ORDER[h % PALETTE_ORDER.length];
}

export function LandscapeArt({
  palette = "mist",
  className = "",
  flip = false,
}: {
  palette?: LandscapePalette;
  className?: string;
  flip?: boolean;
}) {
  const id = useId();
  const p = PALETTES[palette];
  return (
    <svg
      viewBox="0 0 720 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={`block h-full w-full ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.68" cy="0.42" r="0.45">
          <stop offset="0" stopColor={p.glow} stopOpacity="0.95" />
          <stop offset="1" stopColor={p.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.42" />
        </linearGradient>
      </defs>
      <rect width="720" height="400" fill={`url(#${id}-sky)`} />
      <rect width="720" height="400" fill={`url(#${id}-glow)`} />
      {RIDGES.map((d, i) => (
        <g key={i}>
          <path d={d} fill={p.layers[i]} />
          {i < 3 && <path d={d} fill={`url(#${id}-mist)`} />}
        </g>
      ))}
    </svg>
  );
}
