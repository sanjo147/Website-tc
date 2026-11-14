import { Hero } from "@/components/homepage/Hero";
import {
  AccommodationTypes, ContactSection, Destinations, Experiences, FeaturedResorts, Intro, Packages,
  Testimonials, WhyChoose,
} from "@/components/homepage/Sections";
import { whatsappChatUrl } from "@/lib/whatsapp/message";
import { listPublishedResorts, listVerifiedTestimonials } from "@/services/resort-service";

// Database content is refreshed at most every 5 minutes, and immediately after admin edits.
export const revalidate = 300;

export default async function HomePage() {
  const [resorts, testimonials] = await Promise.all([listPublishedResorts(), listVerifiedTestimonials()]);
  return (
    <>
      <Hero />
      <Intro />
      <FeaturedResorts result={resorts} />
      <AccommodationTypes />
      <Experiences />
      <Packages />
      <Destinations />
      <WhyChoose />
      <Testimonials items={testimonials} />
      <ContactSection whatsappHref={whatsappChatUrl()} />
    </>
  );
}
