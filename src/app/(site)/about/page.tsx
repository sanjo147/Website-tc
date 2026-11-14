import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { LandscapeArt } from "@/components/shared/LandscapeArt";
import { PageHeader } from "@/components/shared/PageHeader";
import { reasons } from "@/content/site";

export const metadata: Metadata = {
  title: "About Us",
  description: "Trikor Ventures is a tourism and resort-booking business focused on Wayanad, Kerala.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="A travel company with one place at heart."
        intro="Trikor Ventures is a tourism and resort-booking business focused on Wayanad, Kerala."
      />
      <section className="py-16 sm:py-24">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden bg-beige-100 sm:aspect-[5/4] lg:aspect-[4/5]">
            <LandscapeArt palette="mist" />
          </div>
          <div>
            <h2 className="text-4xl text-forest-900 sm:text-5xl">What we do</h2>
            <div className="mt-6 space-y-5 text-charcoal-600 sm:text-lg">
              <p>
                We bring together resort stays, curated tour packages and local experiences across Wayanad, and
                help you choose what suits your trip.
              </p>
              <p>
                You browse the stays, pick the accommodation you like and send us an enquiry. A member of our
                team then checks availability with the property and confirms everything with you directly.
              </p>
              <p>
                We want planning a trip to the hills to feel calm and clear – much like the place itself.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <section className="bg-beige-100 py-16 sm:py-24">
        <Container wide>
          <p className="eyebrow text-olive-600">How we work</p>
          <h2 className="mt-3 text-4xl text-forest-900 sm:text-5xl">Travel planned with care.</h2>
          <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason) => (
              <div key={reason.title} className="border-t border-forest-800 pt-6">
                <dt className="font-display text-2xl text-forest-900">{reason.title}</dt>
                <dd className="mt-3 text-sm text-charcoal-600">{reason.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/resorts">Explore Resorts</ButtonLink>
            <ButtonLink href="/contact" variant="outline">Contact us</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
