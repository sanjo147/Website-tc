"use client";

import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/shared/Button";
import { CheckIcon } from "@/components/shared/Icons";

/**
 * Shown after an enquiry has been saved. Tries to open WhatsApp once; if the
 * browser blocks the new tab, the button below does the same thing.
 * The wording never claims the booking is confirmed.
 */
export function EnquiryConfirmation({
  reference,
  whatsappUrl,
  onReset,
}: {
  reference: string;
  whatsappUrl: string | null;
  onReset: () => void;
}) {
  const opened = useRef<string | null>(null);

  useEffect(() => {
    if (!whatsappUrl || opened.current === reference) return;
    opened.current = reference;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }, [reference, whatsappUrl]);

  return (
    <div role="status" aria-live="polite">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-800 text-ivory">
        <CheckIcon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 text-3xl text-forest-900">Enquiry received</h3>
      <p className="mt-3 text-sm text-charcoal-600">
        Thank you. Your enquiry has been saved with the reference below.
      </p>
      <p className="mt-4 border border-beige-300 bg-beige-100 px-4 py-3 text-center font-mono text-lg tracking-wider text-forest-900">
        {reference}
      </p>
      <p className="mt-4 text-sm text-charcoal-600">
        <strong className="font-medium text-charcoal">This is not a confirmed booking yet.</strong> Our team will
        check availability with the property and get back to you to confirm the booking and payment details.
      </p>
      {whatsappUrl ? (
        <>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "md", "mt-6 w-full")}>
            Continue on WhatsApp
          </a>
          <p className="mt-3 text-xs text-charcoal-400">
            WhatsApp opens with your enquiry details filled in. Just press send.
          </p>
        </>
      ) : (
        <p className="mt-5 border-l-2 border-olive-500 pl-3 text-sm text-charcoal-600">
          We have your details and will contact you on the phone number you provided.
        </p>
      )}
      <button type="button" onClick={onReset} className="mt-6 text-sm text-forest-800 underline underline-offset-4 hover:text-olive-700">
        Send another enquiry
      </button>
    </div>
  );
}
