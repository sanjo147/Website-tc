import Link from "next/link";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { ArrowRight } from "@/components/shared/Icons";
import { LandscapeArt } from "@/components/shared/LandscapeArt";
import { DatabaseNotice, Notice } from "@/components/shared/Notice";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GeneralEnquiryForm } from "@/components/booking/GeneralEnquiryForm";
import { ResortCard } from "@/components/resorts/ResortCard";
import { accommodationTypes, destinations, destinationsNote, experiences, packages, reasons } from "@/content/site";
import type { TestimonialRow } from "@/types/database";
import type { ResortListItem, ServiceResult } from "@/types/resort";

const TextLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link
    href={href}
    className="inline-flex items-center gap-2 border-b border-forest-800 pb-1 text-sm font-medium tracking-wide text-forest-900 hover:border-olive-600 hover:text-olive-700"
  >
    {children} <ArrowRight />
  </Link>
);

/* 2 ─ Introduction */
export function Intro() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="eyebrow mb-5 text-olive-600">Welcome to Trikor Ventures</p>
          <h2 className="text-4xl text-forest-900 sm:text-[3.25rem]">
            Wayanad, at the pace it was meant to be seen.
          </h2>
          <div className="mt-7 space-y-5 text-base text-charcoal-600 sm:text-lg">
            <p>
              Mist over the hills in the morning. Tea and coffee growing on the slopes. Forest that still
              belongs to elephants. Wayanad is one of Kerala&rsquo;s most beautiful places to slow down.
            </p>
            <p>
              Trikor Ventures brings together resort stays, curated tour packages and local experiences across
              the district – so planning your time here is simple, clear and personal.
            </p>
          </div>
          <div className="mt-9">
            <TextLink href="/about">About Trikor Ventures</TextLink>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-beige-100 sm:aspect-[5/4] lg:aspect-[4/5]">
          <LandscapeArt palette="forest" />
        </div>
      </Container>
    </section>
  );
}

/* 3 ─ Featured resorts (database) */
export function FeaturedResorts({ result }: { result: ServiceResult<ResortListItem[]> }) {
  const featured = result.data.filter((r) => r.is_featured);
  const shown = (featured.length > 0 ? featured : result.data).slice(0, 3);
  return (
    <section className="bg-beige-100 py-24 sm:py-28">
      <Container wide>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Featured stays"
            title="A collection of places worth the journey."
            intro="Resorts and retreats across Wayanad, each with its own character."
          />
          <TextLink href="/resorts">View all resorts</TextLink>
        </div>
        <div className="mt-14">
          {!result.configured || result.error ? (
            <DatabaseNotice error={result.error} />
          ) : shown.length === 0 ? (
            <Notice title="New stays are on their way">
              <p>We are adding properties to our collection. Tell us what you are looking for and we will help.</p>
            </Notice>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((resort) => (
                <ResortCard key={resort.id} resort={resort} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

/* 4 ─ Browse by accommodation type */
export function AccommodationTypes() {
  return (
    <section className="py-24 sm:py-28">
      <Container wide>
        <SectionHeading
          eyebrow="Ways to stay"
          title="Browse by accommodation type."
          intro="From a cabin for two to a whole villa for the family."
        />
        <ul className="mt-12 grid border-l border-t border-beige-200 sm:grid-cols-2 lg:grid-cols-4">
          {accommodationTypes.map((type) => (
            <li key={type.category} className="border-b border-r border-beige-200">
              <Link
                href={`/resorts?category=${type.category}`}
                className="group flex h-full flex-col justify-between gap-10 p-7 transition-colors hover:bg-forest-900 hover:text-ivory"
              >
                <div>
                  <h3 className="text-[1.75rem] text-forest-900 transition-colors group-hover:text-ivory">{type.title}</h3>
                  <p className="mt-2 text-sm text-charcoal-600 transition-colors group-hover:text-ivory/75">{type.text}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-olive-600 transition-all group-hover:translate-x-1 group-hover:text-olive-300" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* 5 ─ Experiences */
export function Experiences() {
  return (
    <section className="bg-forest-900 py-24 text-ivory sm:py-28">
      <Container wide>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            tone="light"
            eyebrow="Experiences"
            title="The Wayanad you came to find."
            intro="Things to do that are rooted in the land – arranged alongside your stay."
          />
          <Link
            href="/experiences"
            className="inline-flex items-center gap-2 border-b border-ivory/60 pb-1 text-sm font-medium tracking-wide text-ivory hover:border-ivory"
          >
            All experiences <ArrowRight />
          </Link>
        </div>
        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((item, i) => (
            <article key={item.title}>
              <div className="aspect-[3/2] overflow-hidden bg-forest-800">
                <LandscapeArt palette={item.palette} flip={i % 2 === 1} />
              </div>
              <h3 className="mt-6 text-[1.75rem]">{item.title}</h3>
              <p className="mt-2 text-sm text-ivory/75">{item.text}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* 6 ─ Tour packages */
export function Packages() {
  return (
    <section className="py-24 sm:py-28">
      <Container wide className="grid gap-14 lg:grid-cols-[0.9fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Tour packages"
            title="Curated journeys, shaped around you."
            intro="Every package is tailored to your dates, group and budget. Tell us how you like to travel and we will share an itinerary and a price."
          />
          <div className="mt-9">
            <ButtonLink href="/packages">Explore Tour Packages</ButtonLink>
          </div>
        </div>
        <ol className="border-t border-beige-300">
          {packages.map((item, i) => (
            <li key={item.title} className="grid gap-3 border-b border-beige-300 py-8 sm:grid-cols-[4rem_1fr_auto] sm:gap-6">
              <span className="font-display text-3xl text-olive-500">0{i + 1}</span>
              <div>
                <h3 className="text-3xl text-forest-900">{item.title}</h3>
                <p className="mt-2 max-w-lg text-sm text-charcoal-600">{item.text}</p>
              </div>
              <span className="eyebrow self-start pt-2 text-earth-600">{item.duration}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* 7 ─ Destinations */
export function Destinations() {
  return (
    <section className="bg-beige-100 py-24 sm:py-28">
      <Container wide>
        <SectionHeading
          eyebrow="Explore Wayanad"
          title="Places that define these hills."
          intro="Peaks, caves, lakes and forest – all within a day's reach of our stays."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((place, i) => (
            <article key={place.title} className="relative aspect-[4/5] overflow-hidden bg-forest-800 text-ivory sm:aspect-[4/5]">
              <div className="absolute inset-0">
                <LandscapeArt palette={place.palette} flip={i % 3 === 1} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <p className="eyebrow text-ivory/75">{place.area}</p>
                <h3 className="mt-2 text-3xl">{place.title}</h3>
                <p className="mt-2 text-sm text-ivory/80">{place.text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-sm text-charcoal-600">{destinationsNote}</p>
      </Container>
    </section>
  );
}

/* 8 ─ Why choose us */
export function WhyChoose() {
  return (
    <section className="py-24 sm:py-28">
      <Container wide>
        <SectionHeading eyebrow="Why Trikor Ventures" title="Travel planned with care." />
        <dl className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, i) => (
            <div key={reason.title} className="border-t border-forest-800 pt-6">
              <span className="font-display text-xl text-olive-600">0{i + 1}</span>
              <dt className="mt-3 font-display text-2xl text-forest-900">{reason.title}</dt>
              <dd className="mt-3 text-sm text-charcoal-600">{reason.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

/* 9 ─ Testimonials: rendered only when verified, published testimonials exist */
export function Testimonials({ items }: { items: TestimonialRow[] }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-olive-100 py-24 sm:py-28">
      <Container wide>
        <SectionHeading eyebrow="Guest stories" title="In the words of our guests." />
        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <figure key={t.id} className="border-t border-olive-600 pt-7">
              <blockquote className="font-display text-2xl leading-snug text-forest-900">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 text-sm text-charcoal-600">
                {t.customer_name}
                {t.customer_place ? `, ${t.customer_place}` : ""}
                <span className="ml-2 text-olive-700">· Verified guest</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* 10 ─ Contact and enquiry */
export function ContactSection({ whatsappHref }: { whatsappHref: string | null }) {
  return (
    <section id="enquire" className="bg-forest-900 py-24 text-ivory sm:py-28">
      <Container className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHeading
            tone="light"
            eyebrow="Plan your trip"
            title="Tell us what you have in mind."
            intro="Share your dates, group size and the kind of stay you are looking for. Our team will reply with options and availability."
          />
          <ul className="mt-9 space-y-3 text-sm text-ivory/80">
            <li>We reply personally – usually on WhatsApp.</li>
            <li>No payment is taken on this website.</li>
            <li>A booking is confirmed only after we verify availability with the property.</li>
          </ul>
          {whatsappHref && (
            <div className="mt-9">
              <ButtonLink href={whatsappHref} variant="ghost-light" external>Chat on WhatsApp</ButtonLink>
            </div>
          )}
        </div>
        <div className="bg-ivory p-7 text-charcoal sm:p-9">
          <GeneralEnquiryForm />
        </div>
      </Container>
    </section>
  );
}
