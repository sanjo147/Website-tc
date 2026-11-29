import type { Metadata } from "next";
import { HorizontalGallery } from "@/components/motion/HorizontalGallery";
import { Parallax } from "@/components/motion/Parallax";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { CheckIcon } from "@/components/shared/Icons";
import { PageHeader } from "@/components/shared/PageHeader";
import { Photo } from "@/components/shared/Photo";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { destinations, destinationsNote, experiences } from "@/content/site";

export const metadata: Metadata = {
  title: "Experiences in Wayanad",
  description:
    "Plantation walks, guided treks, waterfalls, wildlife drives, village life and campfire evenings in Wayanad, arranged with your stay or tour package.",
};

/** Experiences are sold as part of a package, so they open the package quote form. */
const addToTrip = (title: string) =>
  `/packages?topic=${encodeURIComponent(`I'd like to add "${title}" to a Wayanad package. Our dates and group size:`)}#enquire`;

export default function ExperiencesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Experiences in Wayanad"
        title="Add the best of Wayanad to your trip."
        intro="Plantation walks, treks, waterfalls and wildlife drives, with guides, permits and pick-up arranged. Add any of them to a stay or a package."
        photo={experiences[1].photo}
      >
        <ButtonLink href="/packages" variant="light">See packages with experiences</ButtonLink>
        <ButtonLink href="/resorts" variant="ghost-light">Find a stay</ButtonLink>
      </PageHeader>

      {/* quick jump list */}
      <nav aria-label="Experiences on this page" className="sticky top-18 z-30 border-b border-beige-200 bg-ivory/95 backdrop-blur-sm">
        <Container wide className="flex gap-7 overflow-x-auto py-3.5 text-sm [scrollbar-width:none]">
          {experiences.map((e) => (
            <a key={e.slug} href={`#${e.slug}`} className="whitespace-nowrap text-charcoal-600 hover:text-forest-900">{e.title}</a>
          ))}
        </Container>
      </nav>

      <section className="py-24 sm:py-32">
        <Container wide className="space-y-28 sm:space-y-36">
          {experiences.map((item, i) => (
            <article key={item.slug} id={item.slug} className="grid scroll-mt-36 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              <Parallax
                className={`aspect-[4/3] bg-beige-100 lg:col-span-6 ${i % 2 === 1 ? "lg:order-2 lg:col-start-7" : ""}`}
                strength={10}
              >
                <Photo photo={item.photo} sizes="(min-width: 1024px) 48vw, 100vw" priority={i === 0} />
              </Parallax>
              <div className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                <p className="kicker text-olive-600">{item.tagline}</p>
                <h2 className="mt-2 text-[clamp(2.5rem,4vw,3.75rem)] leading-[1] text-forest-900">{item.title}</h2>
                <p className="mt-5 max-w-lg text-charcoal-600 sm:text-lg">{item.text}</p>

                <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-beige-300 py-5 text-sm">
                  <div>
                    <dt className="text-xs text-charcoal-400">Duration</dt>
                    <dd className="mt-1 text-charcoal">{item.duration}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-charcoal-400">Best time</dt>
                    <dd className="mt-1 text-charcoal">{item.bestTime}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-charcoal-400">Ideal for</dt>
                    <dd className="mt-1 text-charcoal">{item.idealFor}</dd>
                  </div>
                </dl>

                <ul className="mt-6 grid gap-2.5 text-sm text-charcoal sm:grid-cols-2">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 shrink-0 text-olive-600" /> {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={addToTrip(item.title)}>Add to my trip</ButtonLink>
                  <ButtonLink href="/resorts" variant="outline">Find a stay nearby</ButtonLink>
                </div>
              </div>
            </article>
          ))}
        </Container>
      </section>

      <HorizontalGallery
        className="bg-beige-100 py-24 sm:py-28"
        header={
          <Container wide className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading eyebrow="Explore Wayanad" title="Places worth the drive." />
            <p className="max-w-sm text-sm text-charcoal-600">{destinationsNote}</p>
          </Container>
        }
      >
        {destinations.map((place) => (
          <article
            key={place.title}
            className="relative aspect-[3/4] w-[78vw] shrink-0 snap-start overflow-hidden bg-forest-800 text-ivory sm:w-[46vw] lg:aspect-[4/5] lg:w-[30vw]"
          >
            <Photo photo={place.photo} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 78vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="kicker text-ivory/80">{place.area}</p>
              <h3 className="mt-1 text-[2.25rem] leading-tight">{place.title}</h3>
              <p className="mt-2 max-w-xs text-sm text-ivory/80">{place.text}</p>
            </div>
          </article>
        ))}
      </HorizontalGallery>

      <section className="bg-forest-900 py-24 text-ivory sm:py-28">
        <Container wide className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <SectionHeading
              tone="light"
              eyebrow="Plan it in one go"
              title="Pick the experiences. We build the trip around them."
              intro="Tell us what you would like to do and when you are travelling. We pair it with the right stay and send one clear price."
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <ButtonLink href={addToTrip("a few experiences")} variant="light">Get a package quote</ButtonLink>
            <ButtonLink href="/packages" variant="ghost-light">See tour packages</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
