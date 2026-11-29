import { RevealText } from "@/components/motion/RevealText";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  as = "h2",
  size = "lg",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  size?: "lg" | "xl";
}) {
  const light = tone === "light";
  const scale = size === "xl" ? "text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.95]" : "text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1]";
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className={`kicker mb-4 ${light ? "text-olive-300" : "text-olive-600"}`}>{eyebrow}</p>}
      <RevealText as={as} className={`${scale} tracking-[-0.015em] ${light ? "text-ivory" : "text-forest-900"}`}>
        {title}
      </RevealText>
      {intro && (
        <p className={`mt-6 max-w-xl text-base sm:text-lg ${light ? "text-ivory/75" : "text-charcoal-600"}`}>{intro}</p>
      )}
    </div>
  );
}
