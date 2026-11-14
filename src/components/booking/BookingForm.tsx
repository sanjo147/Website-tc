"use client";

import { useActionState, useMemo, useState } from "react";
import { submitBookingEnquiry } from "@/app/actions/enquiry";
import { Field, Honeypot, fieldProps } from "@/components/forms/Field";
import { buttonClass } from "@/components/shared/Button";
import { PRICING_MODEL_LABELS, formatINR } from "@/lib/format";
import { calculateEstimate } from "@/lib/pricing/estimate";
import { initialEnquiryState } from "@/types/booking";
import type { RoomDetail } from "@/types/resort";
import { EnquiryConfirmation } from "./EnquiryConfirmation";

const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

const emptyContact = { fullName: "", phone: "", email: "", specialRequests: "" };

export function BookingForm({
  resort,
  rooms,
  selectedRoomId,
  onSelectRoom,
  today,
}: {
  resort: { id: string; slug: string; display_name: string };
  rooms: RoomDetail[];
  selectedRoomId: string;
  onSelectRoom: (id: string) => void;
  today: string;
}) {
  const [state, action, pending] = useActionState(submitBookingEnquiry, initialEnquiryState);
  const [stay, setStay] = useState({ checkIn: "", checkOut: "", adults: 2, children: 0, units: 1 });
  const [contact, setContact] = useState(emptyContact);
  const [dismissed, setDismissed] = useState<string | null>(null);

  const room = rooms.find((r) => r.id === selectedRoomId);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  const estimate = useMemo(
    () =>
      room
        ? calculateEstimate({ room, rules: room.pricingRules, ...stay })
        : null,
    [room, stay],
  );
  const overCapacity = room ? stay.adults + stay.children > room.max_capacity * stay.units : false;

  const setNumber = (key: "adults" | "children" | "units") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setStay((s) => ({ ...s, [key]: Math.max(0, Math.floor(Number(e.target.value) || 0)) }));
  const setText = (key: keyof typeof emptyContact) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setContact((c) => ({ ...c, [key]: e.target.value }));

  if (state.status === "success" && state.reference && dismissed !== state.reference) {
    return (
      <EnquiryConfirmation
        reference={state.reference}
        whatsappUrl={state.whatsappUrl ?? null}
        onReset={() => {
          setContact(emptyContact);
          setDismissed(state.reference ?? null);
        }}
      />
    );
  }

  return (
    <form action={action} noValidate className="relative space-y-5">
      <div>
        <p className="eyebrow text-olive-600">Booking enquiry</p>
        <h2 className="mt-2 text-3xl text-forest-900">Check availability</h2>
        <p className="mt-1 text-sm text-charcoal-600">{resort.display_name}</p>
      </div>

      <Honeypot />
      <input type="hidden" name="resortId" value={resort.id} />
      <input type="hidden" name="resortSlug" value={resort.slug} />

      <Field label="Accommodation" name="roomTypeId" error={errors.roomTypeId}>
        <select
          {...fieldProps("roomTypeId", errors.roomTypeId)}
          className="field-input"
          value={selectedRoomId}
          onChange={(e) => onSelectRoom(e.target.value)}
        >
          <option value="">Select an accommodation</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} – {formatINR(r.base_price)} {PRICING_MODEL_LABELS[r.pricing_model]}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Check-in" name="checkIn" error={errors.checkIn}>
          <input
            {...fieldProps("checkIn", errors.checkIn)}
            className="field-input"
            type="date"
            min={today}
            value={stay.checkIn}
            onChange={(e) => {
              const checkIn = e.target.value;
              setStay((s) => ({
                ...s,
                checkIn,
                checkOut: checkIn && (!s.checkOut || s.checkOut <= checkIn) ? addDays(checkIn, 1) : s.checkOut,
              }));
            }}
          />
        </Field>
        <Field label="Check-out" name="checkOut" error={errors.checkOut}>
          <input
            {...fieldProps("checkOut", errors.checkOut)}
            className="field-input"
            type="date"
            min={stay.checkIn ? addDays(stay.checkIn, 1) : today}
            value={stay.checkOut}
            onChange={(e) => setStay((s) => ({ ...s, checkOut: e.target.value }))}
          />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Adults" name="adults" error={errors.adults} className={errors.adults ? "col-span-3" : ""}>
          <input {...fieldProps("adults", errors.adults)} className="field-input" type="number" inputMode="numeric" min={1} max={100} value={stay.adults} onChange={setNumber("adults")} />
        </Field>
        <Field label="Children" name="children" error={errors.children}>
          <input {...fieldProps("children", errors.children)} className="field-input" type="number" inputMode="numeric" min={0} max={100} value={stay.children} onChange={setNumber("children")} />
        </Field>
        <Field label="Units" name="units" error={errors.units}>
          <input {...fieldProps("units", errors.units)} className="field-input" type="number" inputMode="numeric" min={1} max={room?.total_units ?? 50} value={stay.units} onChange={setNumber("units")} />
        </Field>
      </div>
      {room && overCapacity && !errors.adults && (
        <p className="text-sm text-earth-600">
          {room.name} sleeps up to {room.max_capacity} per unit. Add another unit or reduce the number of guests.
        </p>
      )}

      {/* estimated price breakdown */}
      <div className="border border-beige-300 bg-beige-100 p-4" aria-live="polite">
        <p className="eyebrow text-charcoal-600">Estimated price</p>
        {!room ? (
          <p className="mt-2 text-sm text-charcoal-600">Select an accommodation to see an estimate.</p>
        ) : !estimate ? (
          <p className="mt-2 text-sm text-charcoal-600">Choose your dates to see an estimate.</p>
        ) : (
          <>
            <dl className="mt-3 space-y-1.5 text-sm">
              {estimate.lines.map((line, i) => (
                <div key={i} className="flex justify-between gap-4">
                  <dt className="text-charcoal-600">{line.label}</dt>
                  <dd className="tabular-nums text-charcoal">{formatINR(line.amount)}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 border-t border-beige-300 pt-2.5">
                <dt className="font-medium text-charcoal">Estimated total</dt>
                <dd className="font-display text-2xl font-semibold tabular-nums text-forest-900">{formatINR(estimate.total)}</dd>
              </div>
            </dl>
            <ul className="mt-3 space-y-1 text-xs text-charcoal-600">
              {estimate.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <Field label="Your name" name="fullName" error={errors.fullName}>
        <input {...fieldProps("fullName", errors.fullName)} className="field-input" autoComplete="name" value={contact.fullName} onChange={setText("fullName")} />
      </Field>
      <Field label="Phone / WhatsApp number" name="phone" error={errors.phone}>
        <input {...fieldProps("phone", errors.phone)} className="field-input" type="tel" inputMode="tel" autoComplete="tel" value={contact.phone} onChange={setText("phone")} />
      </Field>
      <Field label="Email" name="email" optional error={errors.email}>
        <input {...fieldProps("email", errors.email)} className="field-input" type="email" autoComplete="email" value={contact.email} onChange={setText("email")} />
      </Field>
      <Field label="Special requests" name="specialRequests" optional error={errors.specialRequests}>
        <textarea {...fieldProps("specialRequests", errors.specialRequests)} className="field-input min-h-24" maxLength={2000} value={contact.specialRequests} onChange={setText("specialRequests")} />
      </Field>

      {state.status === "error" && state.message && (
        <p role="alert" className="border-l-2 border-danger pl-3 text-sm text-danger">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "w-full")}>
        {pending ? "Saving your enquiry…" : "Send enquiry on WhatsApp"}
      </button>
      <p className="text-xs text-charcoal-600">
        No payment is taken now. We save your enquiry, then open WhatsApp with the details filled in. Our team
        verifies availability before any booking is confirmed.
      </p>
    </form>
  );
}
