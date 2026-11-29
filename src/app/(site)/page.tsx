import { Hero } from "@/components/homepage/Hero";
import {
  AccommodationTypes, ContactSection, Destinations, Experiences, FeaturedResorts, PackagesShowcase, Testimonials,
} from "@/components/homepage/Sections";
import { BookingSteps } from "@/components/shared/BookingSteps";
import { ButtonLink } from "@/components/shared/Button";
import { Promises } from "@/components/shared/Promises";
import { whatsappChatUrl } from "@/lib/whatsapp/message";
import { listPublishedResorts, listVerifiedTestimonials } from "@/services/resort-service";

// Database content is refreshed at most every 5 minutes, and immediately after admin edits.
export const revalidate = 300;

/*
 * Order follows the business: what we sell (packages, then stays), why it is
 * safe to ask (promises, steps), then the inspiration that supports both.
 */
export default async function HomePage() {
  const [resorts, testimonials] = await Promise.all([listPublishedResorts(), listVerifiedTestimonials()]);
  return (
    <>
      <Hero />
      <Promises />
      <PackagesShowcase />
      <FeaturedResorts result={resorts} />
      <AccommodationTypes />
      <Experiences />
      <Destinations />
      <BookingSteps action={<ButtonLink href="#enquire" variant="light">Get a free quote</ButtonLink>} />
      <Testimonials items={testimonials} />
      <ContactSection whatsappHref={whatsappChatUrl()} />
    </>
  );
}
