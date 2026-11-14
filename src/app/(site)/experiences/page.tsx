import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LandscapeArt } from "@/components/shared/LandscapeArt";
import { PageHeader } from "@/components/shared/PageHeader";
import { destinations, destinationsNote, experiences } from "@/content/site";

export const metadata: Metadata = {
  title: "Experiences in Wayanad",
  description: "Plantation walks, guided treks, waterfalls, wildlife and heritage in Wayanad, Kerala.",
};

export default function ExperiencesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Experiences"
        title="The Wayanad you came to find."
        intro="Things to do that are rooted in the land. We arrange them alongside your stay, based on the season and what is open."
      />
      <section className="py-16 sm:py-24">
        <Container wide className="space-y-16 sm:space-y-24">
          {experiences.map((item, i) => (
            <article key={item.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
              <div className={`aspect-[3/2] overflow-hidden bg-beige-100 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                <LandscapeArt palette={item.palette} flip={i % 2 === 1} />
              </div>
              <div>
                <span className="font-display text-2xl text-olive-500">0{i + 1}</span>
                <h2 className="mt-2 text-4xl text-forest-900 sm:text-5xl">{item.title}</h2>
                <p className="mt-4 max-w-md text-charcoal-600 sm:text-lg">{item.text}</p>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <section className="bg-beige-100 py-16 sm:py-24">
        <Container wide>
          <p className="eyebrow text-olive-600">Explore Wayanad</p>
          <h2 className="mt-3 text-4xl text-forest-900 sm:text-5xl">Places worth the drive.</h2>
          <dl className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((place) => (
              <div key={place.title} className="border-t border-beige-300 py-6">
                <dt className="font-display text-2xl text-forest-900">{place.title}</dt>
                <dd className="mt-1 text-sm text-charcoal-600">
                  <span className="text-earth-600">{place.area}.</span> {place.text}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-2xl text-sm text-charcoal-600">{destinationsNote}</p>
          <div className="mt-10">
            <ButtonLink href="/contact">Plan an experience with us</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
