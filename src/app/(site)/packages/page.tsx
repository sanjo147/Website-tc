import type { Metadata } from "next";
import Link from "next/link";
import { GeneralEnquiryForm } from "@/components/booking/GeneralEnquiryForm";
import { Parallax } from "@/components/motion/Parallax";
import { BookingSteps } from "@/components/shared/BookingSteps";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { CheckIcon } from "@/components/shared/Icons";
import { PageHeader } from "@/components/shared/PageHeader";
import { Photo } from "@/components/shared/Photo";
import { Promises } from "@/components/shared/Promises";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { honeymoonPackages, packageFaqs, packages, quoteTopic } from "@/content/site";
import { formatINR } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp/message";

export const metadata: Metadata = {
  title: "Wayanad Tour and Honeymoon Packages",
  description:
    "Honeymoon packages, weekend breaks, family holidays and group retreats in Wayanad, with stays, transfers and experiences, tailored to your dates and budget.",
};

/** Links back to this page with the quote form prefilled for the chosen package. */
const quoteHref = (title: string, detail?: string) =>
  `/packages?topic=${encodeURIComponent(quoteTopic(title, detail))}#enquire`;

export default async function PackagesPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  const initialMessage = (Array.isArray(topic) ? topic[0] : topic ?? "").replace(/[<>]/g, "").slice(0, 300);
  const fromPrice = formatINR(Math.min(...honeymoonPackages.map((p) => p.priceFrom)));

  return (
    <>
      <PageHeader
        eyebrow="Wayanad tour packages"
        title="Trips planned around you, priced up front."
        intro={`Honeymoons from ${fromPrice} per couple, plus weekend breaks, family holidays and group retreats. Every package is tailored to your dates, group and budget.`}
        photo={packages[0].photo}
      >
        <ButtonLink href="#enquire" variant="light">Get a package quote</ButtonLink>
        <ButtonLink href="#honeymoon" variant="ghost-light">See honeymoon packages</ButtonLink>
      </PageHeader>
      <Promises />

      {/* jump list */}
      <nav aria-label="Packages on this page" className="sticky top-18 z-30 border-b border-beige-200 bg-ivory/95 backdrop-blur-sm">
        <Container wide className="flex gap-7 overflow-x-auto py-3.5 text-sm [scrollbar-width:none]">
          <a href="#honeymoon" className="whitespace-nowrap font-medium text-forest-900">Honeymoon</a>
          {packages.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} className="whitespace-nowrap text-charcoal-600 hover:text-forest-900">{p.title}</a>
          ))}
          <a href="#questions" className="whitespace-nowrap text-charcoal-600 hover:text-forest-900">Questions</a>
          <a href="#enquire" className="ml-auto whitespace-nowrap font-medium text-forest-900 underline underline-offset-4">Get a quote</a>
        </Container>
      </nav>

      {/* honeymoon collection */}
      <section id="honeymoon" className="scroll-mt-32 py-24 sm:py-32">
        <Container wide>
          <SectionHeading
            eyebrow="Honeymoon collection"
            title="Wayanad for two."
            intro="Private stays, slow mornings and evenings that are only yours. Every honeymoon includes room decoration and a welcome on arrival."
          />

          <div className="mt-20 space-y-28 sm:space-y-36">
            {honeymoonPackages.map((p, i) => {
              const whatsapp = buildWhatsAppUrl(`Hello, we'd like to know more about the "${p.title}" honeymoon package (${p.nights}).`);
              return (
                <article key={p.slug} id={p.slug} className="grid scroll-mt-32 gap-10 lg:grid-cols-12 lg:gap-8">
                  <div className={`lg:col-span-6 ${i % 2 === 1 ? "lg:order-2 lg:col-start-7" : ""}`}>
                    <div className="relative lg:sticky lg:top-36">
                      <Parallax className="aspect-[4/5] bg-beige-100" strength={10}>
                        <Photo photo={p.photo} sizes="(min-width: 1024px) 48vw, 100vw" priority={i === 0} />
                      </Parallax>
                      {i === 1 && (
                        <span className="absolute left-4 top-4 bg-ivory px-3 py-1.5 text-xs font-medium text-forest-900">Most booked</span>
                      )}
                    </div>
                  </div>

                  <div className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                    <p className="text-sm text-charcoal-600">{p.nights}</p>
                    <h3 className="mt-1 text-[clamp(2.5rem,4vw,3.75rem)] leading-[1] text-forest-900">{p.title}</h3>
                    <p className="kicker mt-2 text-olive-600">{p.tagline}</p>
                    <p className="mt-5 text-charcoal-600 sm:text-lg">{p.text}</p>

                    <h4 className="eyebrow mt-10 text-charcoal-600">Day by day</h4>
                    <ol className="mt-4 border-l border-beige-300">
                      {p.itinerary.map((d) => (
                        <li key={d.day} className="relative pb-5 pl-6 last:pb-0">
                          <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-olive-500" />
                          <p className="text-sm font-medium text-forest-900">{d.day}</p>
                          <p className="text-sm text-charcoal-600">{d.plan}</p>
                        </li>
                      ))}
                    </ol>

                    <h4 className="eyebrow mt-10 text-charcoal-600">Included</h4>
                    <ul className="mt-4 grid gap-2.5 text-sm text-charcoal sm:grid-cols-2">
                      {p.inclusions.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-olive-600" /> {inc}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-10 border-y border-beige-300 py-6">
                      <p className="text-sm text-charcoal-600">From</p>
                      <p className="font-display text-5xl font-semibold leading-none text-forest-900">{formatINR(p.priceFrom)}</p>
                      <p className="mt-2 text-sm text-charcoal-600">per couple, for {p.nights.split(" ")[0]} nights*</p>
                    </div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <ButtonLink href={quoteHref(p.title, p.nights)}>Request this package</ButtonLink>
                      {whatsapp && <ButtonLink href={whatsapp} variant="outline" external>Ask on WhatsApp</ButtonLink>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="mt-16 max-w-2xl text-xs text-charcoal-600">
            *Indicative starting price for two adults. The final price depends on your dates, the stay you choose and
            availability, and is confirmed by our team before you book.
          </p>
        </Container>
      </section>

      {/* other packages */}
      <section className="bg-beige-100 py-24 sm:py-32">
        <Container wide>
          <SectionHeading
            eyebrow="More ways to travel"
            title="Packages for every kind of trip."
            intro="Each one is a starting point. Tell us who is coming and we price it for your group."
          />
          <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-3">
            {packages.map((item) => (
              <article key={item.slug} id={item.slug} className="flex scroll-mt-32 flex-col">
                <Parallax className="aspect-[4/3] bg-beige-200" strength={10}>
                  <Photo photo={item.photo} sizes="(min-width: 768px) 30vw, 100vw" />
                </Parallax>
                <p className="mt-6 text-sm text-charcoal-600">{item.duration}</p>
                <h3 className="mt-1 text-[2.25rem] leading-tight text-forest-900">{item.title}</h3>
                <p className="mt-2 text-sm text-charcoal-600">{item.text}</p>
                <ul className="mt-5 space-y-2 border-t border-beige-300 pt-5 text-sm text-charcoal">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 shrink-0 text-olive-600" /> {h}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <ButtonLink href={quoteHref(item.title, item.duration)} className="w-full">Get a quote for this trip</ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* custom trip */}
      <section className="py-24 sm:py-32">
        <Container wide className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Something else in mind?"
              title="We will build the trip from scratch."
              intro="Anniversaries, workations, reunions, a week with the grandparents. Pick a resort you like, or just send your dates and budget."
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <ButtonLink href={quoteHref("a custom Wayanad trip")}>Plan a custom trip</ButtonLink>
            <ButtonLink href="/resorts" variant="outline">Start from a resort</ButtonLink>
          </div>
        </Container>
      </section>

      <BookingSteps action={<ButtonLink href="#enquire" variant="light">Get a package quote</ButtonLink>} />

      {/* questions */}
      <section id="questions" className="scroll-mt-32 py-24 sm:py-32">
        <Container wide className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Before you ask" title="Common questions." />
          </div>
          <div className="divide-y divide-beige-300 border-y border-beige-300 lg:col-span-7 lg:col-start-6">
            {packageFaqs.map((faq) => (
              <details key={faq.question} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl text-forest-900 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span aria-hidden="true" className="text-3xl leading-none text-olive-600 transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-charcoal-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* quote form */}
      <section id="enquire" className="scroll-mt-28 bg-beige-100 py-24 sm:py-32">
        <Container wide className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Get a package quote"
              title="Tell us your dates. We send the plan and the price."
              intro="Sending a request is free. We reply personally, usually on WhatsApp, with an itinerary and a clear price for your group."
            />
            <p className="mt-8 text-sm text-charcoal-600">
              Prefer to choose your own stay?{" "}
              <Link href="/resorts" className="text-forest-900 underline underline-offset-4">Browse resorts</Link>
            </p>
          </div>
          <div className="bg-ivory-50 p-7 sm:p-10 lg:col-span-6 lg:col-start-7">
            <GeneralEnquiryForm
              key={initialMessage}
              initialMessage={initialMessage}
              heading="Request a package quote"
              submitLabel="Send quote request"
            />
          </div>
        </Container>
      </section>
    </>
  );
}
