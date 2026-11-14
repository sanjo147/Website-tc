/**
 * Site-wide configuration. Everything that differs between environments comes
 * from environment variables (see .env.example). Nothing here is secret.
 */
export const siteConfig = {
  name: "Trikor Ventures",
  shortName: "Trikor",
  description:
    "Resort stays, curated tour packages and local experiences in Wayanad, Kerala.",
  /** Digits only, with country code, e.g. 919876543210. Empty until configured. */
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Optional licensed hero footage, e.g. /videos/wayanad-hero.mp4 */
  heroVideoUrl: process.env.NEXT_PUBLIC_HERO_VIDEO_URL ?? "",
  heroPosterUrl: process.env.NEXT_PUBLIC_HERO_POSTER_URL ?? "",
  nav: [
    { label: "Home", href: "/" },
    { label: "Resorts", href: "/resorts" },
    { label: "Experiences", href: "/experiences" },
    { label: "Tour Packages", href: "/packages" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

export const STORAGE_BUCKET = "resort-media";
