export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
}) {
  const light = tone === "light";
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && <p className={`eyebrow mb-4 ${light ? "text-olive-300" : "text-olive-600"}`}>{eyebrow}</p>}
      <Tag className={`text-4xl sm:text-5xl ${light ? "text-ivory" : "text-forest-900"}`}>{title}</Tag>
      {intro && (
        <p className={`mt-5 text-base sm:text-lg ${light ? "text-ivory/80" : "text-charcoal-600"}`}>{intro}</p>
      )}
    </div>
  );
}
