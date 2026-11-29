"use client";

import { useActionState, useState } from "react";
import { submitGeneralEnquiry } from "@/app/actions/enquiry";
import { Field, Honeypot, fieldProps } from "@/components/forms/Field";
import { buttonClass } from "@/components/shared/Button";
import { initialEnquiryState } from "@/types/booking";
import { EnquiryConfirmation } from "./EnquiryConfirmation";

const empty = { fullName: "", phone: "", email: "", message: "" };

export function GeneralEnquiryForm({
  initialMessage = "",
  heading = "Send an enquiry",
  submitLabel = "Send enquiry",
}: {
  initialMessage?: string;
  heading?: string;
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(submitGeneralEnquiry, initialEnquiryState);
  const [values, setValues] = useState({ ...empty, message: initialMessage });
  const [dismissed, setDismissed] = useState<string | null>(null);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  if (state.status === "success" && state.reference && dismissed !== state.reference) {
    return (
      <EnquiryConfirmation
        reference={state.reference}
        whatsappUrl={state.whatsappUrl ?? null}
        onReset={() => {
          setValues(empty);
          setDismissed(state.reference ?? null);
        }}
      />
    );
  }

  return (
    <form action={action} noValidate className="relative space-y-5">
      <h3 className="text-3xl text-forest-900">{heading}</h3>
      <Honeypot />
      <Field label="Your name" name="fullName" error={errors.fullName}>
        <input {...fieldProps("fullName", errors.fullName)} className="field-input" autoComplete="name" value={values.fullName} onChange={set("fullName")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone / WhatsApp number" name="phone" error={errors.phone}>
          <input {...fieldProps("phone", errors.phone)} className="field-input" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} />
        </Field>
        <Field label="Email" name="email" optional error={errors.email}>
          <input {...fieldProps("email", errors.email)} className="field-input" type="email" autoComplete="email" value={values.email} onChange={set("email")} />
        </Field>
      </div>
      <Field label="How can we help?" name="message" error={errors.message} hint="Dates, number of guests and the kind of stay you have in mind.">
        <textarea {...fieldProps("message", errors.message)} className="field-input min-h-32" maxLength={2000} value={values.message} onChange={set("message")} />
      </Field>
      {state.status === "error" && state.message && (
        <p role="alert" className="border-l-2 border-danger pl-3 text-sm text-danger">{state.message}</p>
      )}
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "w-full")}>
        {pending ? "Sending…" : submitLabel}
      </button>
      <p className="text-xs text-charcoal-400">
        We use your details only to reply to this enquiry.
      </p>
    </form>
  );
}
