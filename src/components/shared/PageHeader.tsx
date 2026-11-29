import type { Photo as PhotoData } from "@/content/site";
import { RevealText } from "@/components/motion/RevealText";
import { Container } from "./Container";
import { Photo } from "./Photo";

/**
 * Title band at the top of inner pages. Leaves room for the fixed header.
 * With a photo it becomes a full-bleed cover; `children` holds the page's
 * main calls to action so they are visible without scrolling.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  photo,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  photo?: PhotoData;
  children?: React.ReactNode;
}) {
  if (photo) {
    return (
      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-forest-950 text-ivory">
        <Photo photo={photo} sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-forest-950/50" />
        <Container wide className="relative pb-14 pt-40 sm:pb-20">
          <p className="kicker text-olive-100/90">{eyebrow}</p>
          <RevealText as="h1" className="mt-4 max-w-4xl text-[clamp(3rem,7.5vw,7rem)] leading-[0.95] tracking-[-0.02em]">
            {title}
          </RevealText>
          {intro && <p className="mt-6 max-w-xl text-base text-ivory/85 sm:text-lg">{intro}</p>}
          {children && <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
        </Container>
      </section>
    );
  }

  return (
    <section className="border-b border-beige-200 bg-beige-100 pb-14 pt-36 sm:pb-20 sm:pt-44">
      <Container wide>
        <p className="kicker text-olive-600">{eyebrow}</p>
        <RevealText as="h1" className="mt-4 max-w-4xl text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.98] tracking-[-0.02em] text-forest-900">
          {title}
        </RevealText>
        {intro && <p className="mt-6 max-w-2xl text-base text-charcoal-600 sm:text-lg">{intro}</p>}
        {children && <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
      </Container>
    </section>
  );
}
