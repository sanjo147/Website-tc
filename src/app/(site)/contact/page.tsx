import type { Metadata } from "next";
import Link from "next/link";
import { GeneralEnquiryForm } from "@/components/booking/GeneralEnquiryForm";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Promises } from "@/components/shared/Promises";
import { siteConfig } from "@/lib/config";
import { whatsappChatUrl } from "@/lib/whatsapp/message";

export const metadata: Metadata = {
  title: "Get a Free Quote",
  description: "Send your dates and group size to VAYORA for a free quote on Wayanad tour packages and resort stays.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  // a package or experience page can pre-fill the message; keep it short and plain
  const initialMessage = (Array.isArray(topic) ? topic[0] : topic ?? "").replace(/[<>]/g, "").slice(0, 300);
  const whatsappHref = whatsappChatUrl();
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get a free quote for your Wayanad trip."
        intro="Tell us your dates, group size and budget. We reply personally, usually on WhatsApp, with options, availability and a clear price."
      />
      <Promises />
      <section className="py-16 sm:py-24">
        <Container wide className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div id="enquiry" className="scroll-mt-24 border border-beige-300 bg-ivory-50 p-7 sm:p-10 lg:order-2 lg:col-span-7 lg:col-start-6">
            <GeneralEnquiryForm
              key={initialMessage}
              initialMessage={initialMessage}
              heading="Request a free quote"
              submitLabel="Send quote request"
            />
          </div>

          <div className="lg:order-1 lg:col-span-4">
            <h2 className="text-[2.25rem] leading-tight text-forest-900">Rather talk now?</h2>
            {whatsappHref ? (
              <div className="mt-6">
                <ButtonLink href={whatsappHref} external>Chat on WhatsApp</ButtonLink>
              </div>
            ) : (
              <p className="mt-4 text-sm text-charcoal-600">Send the form and we will get back to you on the number you share.</p>
            )}

            <dl className="mt-10 divide-y divide-beige-200 border-y border-beige-200 text-sm">
              <div className="flex justify-between gap-6 py-4">
                <dt className="text-charcoal-600">Where we work</dt>
                <dd className="text-right">Wayanad, Kerala, India</dd>
              </div>
              {siteConfig.contactEmail && (
                <div className="flex justify-between gap-6 py-4">
                  <dt className="text-charcoal-600">Email</dt>
                  <dd className="text-right">
                    <a href={`mailto:${siteConfig.contactEmail}`} className="underline underline-offset-4">{siteConfig.contactEmail}</a>
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-6 py-4">
                <dt className="text-charcoal-600">How we reply</dt>
                <dd className="text-right">Personally, usually on WhatsApp</dd>
              </div>
            </dl>

            <h3 className="mt-12 text-2xl text-forest-900">Know what you want?</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/packages" className="text-forest-900 underline underline-offset-4 hover:text-olive-600">
                  Choose a tour package
                </Link>{" "}
                <span className="text-charcoal-600">and request it with your dates.</span>
              </li>
              <li>
                <Link href="/resorts" className="text-forest-900 underline underline-offset-4 hover:text-olive-600">
                  Pick a resort and room
                </Link>{" "}
                <span className="text-charcoal-600">to see an estimate and check availability.</span>
              </li>
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
