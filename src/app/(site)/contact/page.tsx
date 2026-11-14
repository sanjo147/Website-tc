import type { Metadata } from "next";
import { GeneralEnquiryForm } from "@/components/booking/GeneralEnquiryForm";
import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { siteConfig } from "@/lib/config";
import { whatsappChatUrl } from "@/lib/whatsapp/message";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send an enquiry to Trikor Ventures about stays, tour packages and experiences in Wayanad.",
};

export default function ContactPage() {
  const whatsappHref = whatsappChatUrl();
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let us help you plan."
        intro="Tell us your dates, group size and the kind of stay you have in mind. We will reply with options and availability."
      />
      <section className="py-16 sm:py-24">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 className="text-4xl text-forest-900">Get in touch</h2>
            <dl className="mt-8 divide-y divide-beige-200 border-y border-beige-200 text-sm">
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
            {whatsappHref && (
              <div className="mt-8">
                <ButtonLink href={whatsappHref} variant="outline" external>Chat on WhatsApp</ButtonLink>
              </div>
            )}
            <p className="mt-8 max-w-sm text-sm text-charcoal-600">
              Sending an enquiry does not confirm a booking. We verify availability with the property first, then
              confirm with you.
            </p>
          </div>
          <div className="border border-beige-300 bg-ivory-50 p-7 sm:p-9">
            <GeneralEnquiryForm />
          </div>
        </Container>
      </section>
    </>
  );
}
