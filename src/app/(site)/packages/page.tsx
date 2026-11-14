import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LandscapeArt } from "@/components/shared/LandscapeArt";
import { PageHeader } from "@/components/shared/PageHeader";
import { packages } from "@/content/site";

export const metadata: Metadata = {
  title: "Wayanad Tour Packages",
  description: "Curated Wayanad tour packages, tailored to your dates, group and budget.",
};

const steps = [
  { title: "Tell us about your trip", text: "Dates, number of guests and the kind of stay and pace you prefer." },
  { title: "We suggest an itinerary", text: "A stay, experiences and a clear price for your group – nothing hidden." },
  { title: "We confirm everything", text: "Once you are happy, we verify availability and confirm your booking." },
];

export default function PackagesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tour packages"
        title="Curated journeys, shaped around you."
        intro="We do not sell fixed, one-size-fits-all tours. Each package below is a starting point that we tailor to your dates, group and budget."
      />
      <section className="py-16 sm:py-24">
        <Container wide className="grid gap-8 sm:grid-cols-2">
          {packages.map((item, i) => (
            <article key={item.title} className="border border-beige-200 bg-ivory-50">
              <div className="aspect-[16/9] overflow-hidden bg-beige-100">
                <LandscapeArt palette={item.palette} flip={i % 2 === 1} />
              </div>
              <div className="p-7 sm:p-9">
                <p className="eyebrow text-earth-600">{item.duration}</p>
                <h2 className="mt-3 text-4xl text-forest-900">{item.title}</h2>
                <p className="mt-3 text-charcoal-600">{item.text}</p>
                <p className="mt-5 text-sm text-charcoal-400">Itinerary and price shared on enquiry.</p>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section className="bg-forest-900 py-16 text-ivory sm:py-24">
        <Container wide>
          <p className="eyebrow text-olive-300">How it works</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">Three simple steps.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-ivory/30 pt-6">
                <span className="font-display text-2xl text-olive-300">0{i + 1}</span>
                <h3 className="mt-2 text-3xl">{step.title}</h3>
                <p className="mt-3 text-sm text-ivory/75">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12">
            <ButtonLink href="/contact" variant="light">Request a package</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
