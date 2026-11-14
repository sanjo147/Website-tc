import { Container } from "./Container";

/** Title band at the top of inner pages. Leaves room for the fixed header. */
export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="border-b border-beige-200 bg-beige-100 pb-14 pt-36 sm:pb-16 sm:pt-40">
      <Container wide>
        <p className="eyebrow text-olive-600">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-5xl text-forest-900 sm:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base text-charcoal-600 sm:text-lg">{intro}</p>}
      </Container>
    </section>
  );
}
