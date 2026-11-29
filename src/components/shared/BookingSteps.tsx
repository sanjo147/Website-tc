import { bookingSteps } from "@/content/site";
import { SectionHeading } from "./SectionHeading";
import { Container } from "./Container";

/** The three steps from enquiry to confirmed trip. A real sequence, so it is numbered. */
export function BookingSteps({ action }: { action?: React.ReactNode }) {
  return (
    <section className="bg-forest-900 py-24 text-ivory sm:py-32">
      <Container wide>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading tone="light" eyebrow="How booking works" title="From first message to confirmed trip." />
          {action}
        </div>
        <ol className="mt-16 grid gap-10 md:grid-cols-3">
          {bookingSteps.map((step, i) => (
            <li key={step.title} className="border-t border-ivory/25 pt-6">
              <span className="font-display text-5xl leading-none text-olive-300">{i + 1}</span>
              <h3 className="mt-4 text-[2rem] leading-tight">{step.title}</h3>
              <p className="mt-3 max-w-sm text-sm text-ivory/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
