"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChatIcon } from "@/components/shared/Icons";

/**
 * Fixed booking bar on phones and tablets, so the next step is always one tap
 * away. On a resort page the main action jumps to its availability form; on
 * the contact page, where the form already fills the screen, it is hidden.
 */
export function MobileActionBar({ whatsappHref }: { whatsappHref: string | null }) {
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  const onResort = /^\/resorts\/[^/]+$/.test(pathname);
  const onPackages = pathname === "/packages";
  const primary = onResort
    ? { href: "#booking", label: "Check availability" }
    : onPackages
      ? { href: "#enquire", label: "Get a package quote" }
      : { href: "/contact#enquiry", label: "Get a free quote" };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-beige-300 bg-ivory/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm lg:hidden">
      <div className="mx-auto flex max-w-xl gap-2">
        <Link
          href={primary.href}
          className="flex min-h-12 flex-1 items-center justify-center bg-forest-900 text-sm font-medium tracking-wide text-ivory active:bg-forest-700"
        >
          {primary.label}
        </Link>
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="flex min-h-12 w-14 items-center justify-center border border-forest-800 text-forest-900"
          >
            <ChatIcon />
          </a>
        )}
      </div>
    </div>
  );
}
