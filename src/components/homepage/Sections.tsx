import Link from "next/link";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { DatabaseNotice, Notice } from "@/components/shared/Notice";
import { Photo } from "@/components/shared/Photo";
import { formatINR } from "@/lib/format";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { GeneralEnquiryForm } from "@/components/booking/GeneralEnquiryForm";
import { ResortCard } from "@/components/resorts/ResortCard";
import { HorizontalGallery } from "@/components/motion/HorizontalGallery";
import { Parallax } from "@/components/motion/Parallax";
import {
  accommodationTypes, destinations, destinationsNote, experiences, honeymoonPackages, packages, quoteTopic,
} from "@/content/site";
import type { TestimonialRow } from "@/types/database";
import type { ResortListItem, ServiceResult } from "@/types/resort";

const TextLink = ({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) => (
  <Link
    href={href}
    className={`link-underline inline-block pb-1 text-sm font-medium tracking-wide ${light ? "text-ivory" : "text-forest-900"}`}
  >
    {children}
  </Link>
);

/** "Private cottages" reads as "private cottages" mid-sentence; "A-frame" keeps its capital. */
const midSentence = (title: string) => (title.startsWith("A-") ? title : title[0].toLowerCase() + title.slice(1));

/* 2 ─ Tour packages: the main product, priced and one click from an itinerary */
export function PackagesShowcase() {
  return (
    <section className="py-24 sm:py-32">
      <Container wide>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Tour packages"
            title="Wayanad, planned for you."
            intro="Start from a package and we tailor it to your dates, group and budget. Stays, transfers and experiences in one price."
          />
          <TextLink href="/packages">See all packages and itineraries</TextLink>
        </div>

        <p className="kicker mt-16 text-earth-600">Honeymoon collection</p>
        <div className="mt-6 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {honeymoonPackages.map((p, i) => (
            <Link key={p.slug} href={`/packages#${p.slug}`} className="group block">
              <div className="relative">
                <Parallax className="aspect-[4/5] bg-beige-100" strength={10}>
                  <Photo
                    photo={p.photo}
                    sizes="(min-width: 768px) 30vw, 100vw"
                    className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                  />
                </Parallax>
                {i === 1 && (
                  <span className="absolute left-4 top-4 bg-ivory px-3 py-1.5 text-xs font-medium text-forest-900">Most booked</span>
                )}
              </div>
              <p className="mt-6 text-sm text-charcoal-600">{p.nights}</p>
              <h3 className="mt-1 text-[2.25rem] leading-tight text-forest-900 transition-colors group-hover:text-olive-600">{p.title}</h3>
              <p className="kicker mt-1 text-olive-600">{p.tagline}</p>
              <div className="mt-5 flex items-end justify-between gap-4 border-t border-beige-300 pt-4">
                <p className="text-sm text-charcoal-600">
                  From <span className="font-display text-[1.75rem] font-semibold text-forest-900">{formatINR(p.priceFrom)}</span>
                  <span className="block text-xs">per couple</span>
                </p>
                <span className="link-underline pb-0.5 text-sm font-medium text-forest-900">View itinerary</span>
              </div>
            </Link>
          ))}
        </div>

        <p className="kicker mt-24 text-earth-600">More ways to travel</p>
        <ul className="mt-6 border-t border-beige-300">
          {packages.map((item) => (
            <li key={item.slug} className="grid gap-4 border-b border-beige-300 py-8 md:grid-cols-[minmax(0,1fr)_9rem_auto] md:items-center md:gap-10">
              <div>
                <h3 className="text-[2.25rem] leading-tight text-forest-900">
                  <Link href={`/packages#${item.slug}`} className="hover:text-olive-600">{item.title}</Link>
                </h3>
                <p className="mt-2 max-w-xl text-sm text-charcoal-600">{item.text}</p>
              </div>
              <p className="kicker text-earth-600">{item.duration}</p>
              <ButtonLink href={`/packages?topic=${encodeURIComponent(quoteTopic(item.title))}#enquire`} variant="outline">
                Get a quote
              </ButtonLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* 3 ─ Featured resorts (database) */
export function FeaturedResorts({ result }: { result: ServiceResult<ResortListItem[]> }) {
  const featured = result.data.filter((r) => r.is_featured);
  const shown = (featured.length > 0 ? featured : result.data).slice(0, 3);
  return (
    <section className="bg-beige-100 py-28 sm:py-36">
      <Container wide>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Featured stays"
            title="Places worth the drive up the ghat."
            intro="Resorts and retreats across Wayanad, each with its own character."
          />
          <TextLink href="/resorts">See all resorts</TextLink>
        </div>
        <div className="mt-16">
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

/* 4 ─ Browse by accommodation type, written as a sentence of links */
export function AccommodationTypes() {
  const last = accommodationTypes.length - 1;
  return (
    <section className="py-28 sm:py-36">
      <Container wide>
        <p className="kicker text-olive-600">Ways to stay</p>
        <p className="mt-6 max-w-6xl font-display text-[clamp(2rem,4.8vw,4.5rem)] leading-[1.15] tracking-[-0.015em] text-charcoal-400">
          Stay in{" "}
          {accommodationTypes.map((type, i) => (
            <span key={type.category}>
              {i === last && "or "}
              <Link
                href={`/resorts?category=${type.category}`}
                title={type.text}
                className="link-underline text-forest-900 transition-colors hover:text-olive-600"
              >
                {midSentence(type.title)}
              </Link>
              {i < last - 1 ? ", " : i === last - 1 ? " " : "."}
            </span>
          ))}
        </p>
        <p className="mt-10 max-w-lg text-base text-charcoal-600">
          From a cabin for two to a whole villa for the family. Each listing shows its rooms, what is included and an
          estimate for your dates.
        </p>
      </Container>
    </section>
  );
}

/* 5 ─ Experiences: three staggered columns on wide screens */
export function Experiences() {
  return (
    <section className="bg-forest-900 py-28 text-ivory sm:py-36">
      <Container wide>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            tone="light"
            eyebrow="Experiences"
            title="The Wayanad you came to find."
            intro="Things to do that are rooted in the land, arranged alongside your stay."
          />
          <TextLink href="/experiences" light>All experiences</TextLink>
        </div>
        <div className="mt-20 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-24">
          {experiences.map((item, i) => (
            <Link
              key={item.slug}
              href={`/experiences#${item.slug}`}
              className={`group block ${i % 3 === 1 ? "lg:translate-y-24" : ""}`}
            >
              <Parallax className="aspect-[4/5] bg-forest-800" strength={10}>
                <Photo
                  photo={item.photo}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                />
              </Parallax>
              <div className="mt-6 flex items-baseline justify-between gap-4">
                <h3 className="text-[2rem] leading-tight">{item.title}</h3>
                <span className="shrink-0 text-xs text-ivory/60">{item.duration}</span>
              </div>
              <p className="kicker mt-1 text-olive-300">{item.tagline}</p>
              <p className="mt-3 max-w-sm text-sm text-ivory/70">{item.text}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* 7 ─ Destinations: the one pinned, sideways-scrolling moment on the page */
export function Destinations() {
  return (
    <HorizontalGallery
      className="bg-beige-100 py-28 sm:py-32"
      header={
        <Container wide className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow="Explore Wayanad" title="Places that define these hills." />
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
  );
}

/* 9 ─ Testimonials: rendered only when verified, published testimonials exist */
export function Testimonials({ items }: { items: TestimonialRow[] }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-olive-100 py-28 sm:py-36">
      <Container wide>
        <SectionHeading eyebrow="Guest stories" title="In the words of our guests." />
        <div className="mt-16 grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <figure key={t.id} className="border-t border-olive-600 pt-8">
              <blockquote className="font-display text-[1.75rem] leading-snug text-forest-900">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-6 text-sm text-charcoal-600">
                {t.customer_name}
                {t.customer_place ? `, ${t.customer_place}` : ""}
                <span className="block text-olive-700">Verified guest</span>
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
    <section id="enquire" className="scroll-mt-16 bg-beige-100 py-28 sm:py-36">
      <Container wide className="grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="Plan your trip"
            title="Get a free quote for your trip."
            intro="Share your dates, group size and budget. We reply with a package or stay that fits, and a clear price."
          />
          <ul className="mt-10 space-y-3 border-l border-olive-300 pl-5 text-sm text-charcoal-600">
            <li>We reply personally, usually on WhatsApp.</li>
            <li>No payment is taken on this website.</li>
            <li>A booking is confirmed only after we check availability with the property.</li>
          </ul>
          {whatsappHref && (
            <div className="mt-10">
              <ButtonLink href={whatsappHref} variant="outline" external>Chat on WhatsApp</ButtonLink>
            </div>
          )}
        </div>
        <div className="bg-ivory-50 p-7 text-charcoal shadow-[0_1px_0_var(--color-beige-300)] sm:p-10 lg:col-span-6 lg:col-start-7">
          <GeneralEnquiryForm heading="Get a free quote" submitLabel="Send quote request" />
        </div>
      </Container>
    </section>
  );
}
