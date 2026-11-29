import type { Metadata } from "next";
import Link from "next/link";
import { Parallax } from "@/components/motion/Parallax";
import { RevealText } from "@/components/motion/RevealText";
import { BookingSteps } from "@/components/shared/BookingSteps";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Photo } from "@/components/shared/Photo";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { experiences, honeymoonPackages, reasons, sitePhotos } from "@/content/site";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: "About Us",
  description: "VAYORA is a Wayanad travel company selling tour packages and resort stays, each confirmed personally by our team.",
};

export default function AboutPage() {
  const offers = [
    {
      title: "Tour packages",
      text: `Honeymoons from ${formatINR(Math.min(...honeymoonPackages.map((p) => p.priceFrom)))} per couple, plus weekend, family and group trips with stays, transfers and experiences in one price.`,
      href: "/packages",
      cta: "See tour packages",
      photo: honeymoonPackages[0].photo,
    },
    {
      title: "Resort stays",
      text: "Cottages, cabins, treehouses and villas across Wayanad. Pick a room, see an estimate for your dates and we confirm it with the property.",
      href: "/resorts",
      cta: "Browse resorts",
      photo: sitePhotos.intro,
    },
    {
      title: "Experiences",
      text: "Plantation walks, treks, waterfalls and wildlife drives, with guides, permits and pick-up arranged alongside your stay.",
      href: "/experiences",
      cta: "See experiences",
      photo: experiences[0].photo,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="About VAYORA"
        title="One place, planned properly."
        intro="We are a Wayanad travel company. We sell tour packages and resort stays here and nowhere else, and a person on our team confirms every booking."
        photo={sitePhotos.about}
      >
        <ButtonLink href="/packages" variant="light">See tour packages</ButtonLink>
        <ButtonLink href="/contact#enquiry" variant="ghost-light">Get a free quote</ButtonLink>
      </PageHeader>

      <section className="py-24 sm:py-36">
        <Container wide>
          <RevealText className="max-w-[30ch] text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[1.06] tracking-[-0.015em] text-forest-900">
            Mist over the hills in the morning, tea on the slopes, and forest that still belongs to elephants.
          </RevealText>
          <div className="mt-12 grid gap-8 text-charcoal-600 sm:text-lg lg:grid-cols-12">
            <p className="lg:col-span-5">
              Wayanad is one of Kerala&rsquo;s most beautiful places to slow down, and one of the hardest to plan
              from far away. Stays are spread across the district, roads close in the monsoon and the best walks
              need a local guide.
            </p>
            <p className="lg:col-span-5 lg:col-start-7">
              So we do the planning. We know the properties, check availability for your dates and put together
              stays and trips with a clear price before you commit to anything.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-beige-100 py-24 sm:py-32">
        <Container wide>
          <SectionHeading eyebrow="What we offer" title="Three ways to book Wayanad with us." />
          <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-3">
            {offers.map((offer) => (
              <Link key={offer.title} href={offer.href} className="group block">
                <Parallax className="aspect-[4/3] bg-beige-200" strength={10}>
                  <Photo photo={offer.photo} sizes="(min-width: 768px) 30vw, 100vw" />
                </Parallax>
                <h3 className="mt-6 text-[2.25rem] leading-tight text-forest-900 transition-colors group-hover:text-olive-600">{offer.title}</h3>
                <p className="mt-2 text-sm text-charcoal-600">{offer.text}</p>
                <span className="link-underline mt-5 inline-block pb-0.5 text-sm font-medium text-forest-900">{offer.cta}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container wide className="grid gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Why book with us" title="Travel planned with care." />
          </div>
          <dl className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {reasons.map((reason) => (
              <div key={reason.title} className="border-t border-forest-800/80 pt-6">
                <dt className="font-display text-[1.75rem] leading-tight text-forest-900">{reason.title}</dt>
                <dd className="mt-3 text-sm text-charcoal-600">{reason.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <BookingSteps action={<ButtonLink href="/contact#enquiry" variant="light">Get a free quote</ButtonLink>} />
    </>
  );
}
