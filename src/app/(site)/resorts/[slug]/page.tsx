import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResortBooking } from "@/components/resorts/ResortBooking";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { CheckIcon, PinIcon } from "@/components/shared/Icons";
import { MediaImage } from "@/components/shared/MediaImage";
import { DatabaseNotice } from "@/components/shared/Notice";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { quoteTopic } from "@/content/site";
import { PRICING_MODEL_LABELS, PROPERTY_TYPE_LABELS, formatINR, formatTime, todayInIST } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp/message";
import { mediaUrl } from "@/services/media-service";
import { getResortBySlug } from "@/services/resort-service";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: resort } = await getResortBySlug(slug);
  if (!resort) return { title: "Resort" };
  const cover = mediaUrl(resort.coverPath);
  return {
    title: `${resort.display_name}, ${resort.location}`,
    description: resort.short_description || undefined,
    openGraph: cover ? { images: [cover] } : undefined,
  };
}

const lines = (text: string) => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

const AMENITY_GROUPS: Record<string, string> = {
  pool: "Pools",
  view: "Views",
  suitability: "Good for",
  dining: "Dining",
  activity: "Activities",
  general: "Facilities",
  room: "In the rooms",
};

export default async function ResortPage({ params }: Props) {
  const { slug } = await params;
  const result = await getResortBySlug(slug);
  if (!result.configured || result.error) {
    return (
      <Container className="pb-24 pt-40">
        <DatabaseNotice error={result.error} />
      </Container>
    );
  }
  const resort = result.data;
  if (!resort) notFound();

  const photos = resort.media.filter((m) => m.media_type === "image" && !m.is_cover);
  const videos = resort.media.filter((m) => m.media_type === "video");
  const hasCoordinates = resort.latitude !== null && resort.longitude !== null;
  const mapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${resort.latitude},${resort.longitude}`
    : null;
  const amenityGroups = Object.entries(AMENITY_GROUPS)
    .map(([key, label]) => ({ label, items: resort.amenities.filter((a) => a.category === key) }))
    .filter((g) => g.items.length > 0);
  const activities = lines(resort.activities);
  const policies = lines(resort.policies);
  const cheapest = [...resort.rooms].sort((a, b) => a.base_price - b.base_price)[0];
  const whatsapp = buildWhatsAppUrl(`Hello, I'd like to check availability at ${resort.display_name} (${resort.location}).`);
  const packageQuote = `/packages?topic=${encodeURIComponent(quoteTopic(`a package with a stay at ${resort.display_name}`))}#enquire`;

  return (
    <>
      {/* 1 ─ cover */}
      <section className="relative flex min-h-[68svh] items-end bg-forest-900 text-ivory">
        <MediaImage path={resort.coverPath} alt={resort.display_name} seed={resort.resort_code} sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-forest-950/45" />
        <Container wide className="relative pb-12 pt-40">
          <nav aria-label="Breadcrumb" className="text-sm text-ivory/75">
            <Link href="/resorts" className="hover:text-ivory">Resorts</Link>
            <span className="mx-2">/</span>
            <span aria-current="page">{resort.display_name}</span>
          </nav>
          <p className="eyebrow mt-6 text-ivory/80">{PROPERTY_TYPE_LABELS[resort.property_type]}</p>
          <h1 className="mt-3 max-w-4xl text-5xl sm:text-7xl">{resort.display_name}</h1>
          <p className="mt-4 flex items-center gap-2 text-ivory/90">
            <PinIcon className="h-5 w-5" /> {resort.location}, Wayanad
          </p>
          <div className="mt-9 flex flex-col gap-6 border-t border-ivory/25 pt-7 sm:flex-row sm:items-end sm:justify-between">
            {cheapest ? (
              <p className="text-sm text-ivory/80">
                From <span className="font-display text-4xl font-semibold text-ivory">{formatINR(cheapest.base_price)}</span>{" "}
                {PRICING_MODEL_LABELS[cheapest.pricing_model]}
              </p>
            ) : (
              <p className="text-sm text-ivory/80">Price on request</p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#booking" variant="light">Check availability</ButtonLink>
              {whatsapp && <ButtonLink href={whatsapp} variant="ghost-light" external>Ask on WhatsApp</ButtonLink>}
            </div>
          </div>
        </Container>
      </section>

      {/* 2 ─ gallery */}
      {photos.length > 0 && (
        <section aria-label="Photo gallery" className="bg-beige-100 py-6">
          <Container wide>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.slice(0, 8).map((photo, i) => (
                <li key={photo.id} className={`relative aspect-[4/3] overflow-hidden bg-beige-200 ${i === 0 ? "col-span-2 row-span-2 aspect-auto min-h-56" : ""}`}>
                  <a href={mediaUrl(photo.storage_path) ?? "#"} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${i + 1} in full size`}>
                    <MediaImage
                      path={photo.storage_path}
                      alt={photo.alt_text || `${resort.display_name} – photo ${i + 1}`}
                      sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <Container wide className="py-16 sm:py-20">
        {/* 3 ─ overview */}
        <section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-labelledby="overview-heading">
          <div>
            <p className="eyebrow text-olive-600">Overview</p>
            <h2 id="overview-heading" className="mt-3 text-4xl text-forest-900">About this stay</h2>
            {resort.short_description && (
              <p className="mt-6 font-display text-2xl leading-snug text-forest-800">{resort.short_description}</p>
            )}
            {resort.description && (
              <p className="prose-plain mt-5 max-w-3xl text-base text-charcoal-600">{resort.description}</p>
            )}
          </div>
          <dl className="h-fit divide-y divide-beige-200 border-y border-beige-200 text-sm">
            {[
              ["Property type", PROPERTY_TYPE_LABELS[resort.property_type]],
              ["Location", `${resort.location}, Wayanad`],
              ["Check-in", `From ${formatTime(resort.check_in_time)}`],
              ["Check-out", `Until ${formatTime(resort.check_out_time)}`],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-between gap-6 py-3.5">
                <dt className="text-charcoal-600">{term}</dt>
                <dd className="text-right text-charcoal">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 4 ─ location */}
        <section className="mt-20 border-t border-beige-200 pt-14" aria-labelledby="location-heading">
          <p className="eyebrow text-olive-600">Location</p>
          <h2 id="location-heading" className="mt-3 text-4xl text-forest-900">Where you will be</h2>
          <p className="mt-5 max-w-2xl text-charcoal-600">
            {resort.address || `${resort.location}, Wayanad, Kerala`}
          </p>
          {mapsUrl ? (
            <div className="mt-6">
              <ButtonLink href={mapsUrl} variant="outline" size="sm" external>Open in Google Maps</ButtonLink>
            </div>
          ) : (
            <p className="mt-3 text-sm text-charcoal-400">Exact directions are shared when your booking is confirmed.</p>
          )}
        </section>

        {/* 5 ─ amenities */}
        {amenityGroups.length > 0 && (
          <section className="mt-20 border-t border-beige-200 pt-14" aria-labelledby="amenities-heading">
            <p className="eyebrow text-olive-600">Amenities</p>
            <h2 id="amenities-heading" className="mt-3 text-4xl text-forest-900">What this place offers</h2>
            <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {amenityGroups.map((group) => (
                <div key={group.label}>
                  <h3 className="font-sans text-sm font-medium text-charcoal">{group.label}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-charcoal-600">
                    {group.items.map((a) => (
                      <li key={a.id} className="flex items-center gap-2">
                        <CheckIcon className="h-4 w-4 shrink-0 text-olive-600" /> {a.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6–10 ─ accommodation, pricing, activities, policies, booking enquiry */}
        <div className="mt-20 border-t border-beige-200 pt-14">
          <ResortBooking
            resort={{ id: resort.id, slug: resort.slug, display_name: resort.display_name, resort_code: resort.resort_code }}
            rooms={resort.rooms}
            today={todayInIST()}
          >
            {(activities.length > 0 || videos.length > 0) && (
              <section aria-labelledby="activities-heading">
                <p className="eyebrow text-olive-600">Activities</p>
                <h2 id="activities-heading" className="mt-3 text-4xl text-forest-900">Things to do here</h2>
                {activities.length > 0 && (
                  <ul className="mt-6 grid gap-x-8 gap-y-3 text-charcoal-600 sm:grid-cols-2">
                    {activities.map((item) => (
                      <li key={item} className="flex gap-3 border-b border-beige-200 pb-3">
                        <span className="text-olive-500">—</span> {item}
                      </li>
                    ))}
                  </ul>
                )}
                {videos.slice(0, 1).map((video) => (
                  <video key={video.id} controls preload="none" playsInline className="mt-8 aspect-video w-full bg-forest-950">
                    <source src={mediaUrl(video.storage_path) ?? ""} />
                  </video>
                ))}
              </section>
            )}
            <section aria-labelledby="policies-heading">
              <p className="eyebrow text-olive-600">Policies</p>
              <h2 id="policies-heading" className="mt-3 text-4xl text-forest-900">Good to know</h2>
              <ul className="mt-6 space-y-3 text-charcoal-600">
                <li className="flex gap-3">
                  <span className="text-olive-500">—</span>
                  Check-in from {formatTime(resort.check_in_time)}, check-out until {formatTime(resort.check_out_time)}.
                </li>
                {policies.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="text-olive-500">—</span> {item}
                  </li>
                ))}
                <li className="flex gap-3">
                  <span className="text-olive-500">—</span>
                  Sending an enquiry does not confirm a booking. Our team verifies availability and confirms with you.
                </li>
              </ul>
            </section>
          </ResortBooking>
        </div>
      </Container>

      {/* upsell: turn the stay into a package */}
      <section className="bg-forest-900 py-24 text-ivory sm:py-28">
        <Container wide className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <SectionHeading
              tone="light"
              eyebrow="Make it a package"
              title={`Add transfers and experiences to your stay at ${resort.display_name}.`}
              intro="Plantation walks, waterfall trails, wildlife drives and a car for the trip. We put it together with your stay and send one clear price."
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <ButtonLink href={packageQuote} variant="light">Get a package quote</ButtonLink>
            <ButtonLink href="/packages" variant="ghost-light">See tour packages</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
