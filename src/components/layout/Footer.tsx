import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { Container } from "@/components/shared/Container";
import { ChatIcon } from "@/components/shared/Icons";

export function Footer({ whatsappHref }: { whatsappHref: string | null }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-forest-950 text-ivory/80">
      <Container wide className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="font-display text-3xl font-semibold tracking-[0.18em] text-ivory">VAYORA</p>
          <p className="mt-1 text-[0.625rem] tracking-[0.46em] text-ivory/70">WAYANAD</p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            Resort stays, curated tour packages and local experiences in Wayanad, Kerala.
          </p>
        </div>

        <div>
          <h2 className="eyebrow font-sans text-olive-300">Explore</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {siteConfig.nav.slice(1, 4).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ivory">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow font-sans text-olive-300">Company</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link href="/about" className="hover:text-ivory">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-ivory">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow font-sans text-olive-300">Get in touch</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li>Wayanad, Kerala, India</li>
            {siteConfig.contactEmail && (
              <li>
                <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-ivory">{siteConfig.contactEmail}</a>
              </li>
            )}
            <li>
              {whatsappHref ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory">
                  <ChatIcon className="h-4 w-4" /> Chat on WhatsApp
                </a>
              ) : (
                <Link href="/contact" className="inline-flex items-center gap-2 hover:text-ivory">
                  <ChatIcon className="h-4 w-4" /> Send an enquiry
                </Link>
              )}
            </li>
          </ul>
        </div>
      </Container>
      <div aria-hidden="true" className="overflow-hidden">
        <p className="mx-auto max-w-7xl translate-y-[0.18em] px-5 text-center font-display text-[21vw] font-medium leading-[0.8] tracking-[0.04em] text-ivory/[0.07] sm:px-8 xl:text-[17rem]">
          VAYORA
        </p>
      </div>
      <div className="border-t border-ivory/10">
        <Container wide className="flex flex-col gap-2 py-6 text-xs text-ivory/55 sm:flex-row sm:justify-between">
          <p>© {year} {siteConfig.name}. All rights reserved.</p>
          <p>Bookings are confirmed by our team after availability is verified.</p>
        </Container>
      </div>
    </footer>
  );
}
