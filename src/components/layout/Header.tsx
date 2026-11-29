"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/config";
import { ChatIcon, CloseIcon, MenuIcon } from "@/components/shared/Icons";

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

export function Header({ whatsappHref }: { whatsappHref: string | null }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 24, () => false);

  // the mobile menu closes itself when the route changes
  const open = openOn === pathname;
  // over the homepage hero the header is transparent until the visitor scrolls
  const overHero = pathname === "/" && !scrolled && !open;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const contactHref = whatsappHref ?? "/contact";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        overHero ? "bg-transparent text-ivory" : "border-b border-beige-200 bg-ivory text-forest-900"
      }`}
    >
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="flex flex-col leading-none" aria-label={`${siteConfig.name} – home`}>
          <span className="font-display text-2xl font-semibold tracking-[0.18em]">VAYORA</span>
          <span className="mt-1 text-[0.5625rem] font-medium tracking-[0.46em] opacity-80">WAYANAD</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`border-b py-1 text-sm tracking-wide transition-colors ${
                isActive(item.href)
                  ? "border-current"
                  : "border-transparent opacity-80 hover:border-current hover:opacity-100"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/contact#enquiry"
            className={`mr-2 hidden min-h-10 items-center border px-4 text-sm tracking-wide transition-colors sm:inline-flex ${
              overHero
                ? "border-ivory/60 hover:bg-ivory hover:text-forest-900"
                : "border-forest-800 hover:bg-forest-800 hover:text-ivory"
            }`}
          >
            Get a free quote
          </Link>
          <a
            href={contactHref}
            {...(whatsappHref ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={whatsappHref ? "Chat with us on WhatsApp" : "Contact us"}
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-current/10"
          >
            <ChatIcon />
          </a>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-beige-200 bg-ivory lg:hidden">
          <ul className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpenOn(null)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block border-b border-beige-200 py-3.5 font-display text-2xl ${
                    isActive(item.href) ? "text-forest-900" : "text-charcoal-600"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
