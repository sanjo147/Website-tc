"use server";

import { calculateEstimate } from "@/lib/pricing/estimate";
import { bookingEnquirySchema, generalEnquirySchema } from "@/lib/validations/enquiry";
import { fieldErrors } from "@/lib/validations/helpers";
import { buildBookingMessage, buildGeneralMessage, buildWhatsAppUrl } from "@/lib/whatsapp/message";
import { createEnquiry } from "@/services/enquiry-service";
import { getResortBySlug } from "@/services/resort-service";
import type { EnquiryFormState } from "@/types/booking";

const GENERIC_ERROR =
  "Sorry, we could not send your enquiry just now. Please try again in a moment or contact us directly.";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

/**
 * Booking enquiry.
 * Order matters: validate → save in the database → only then prepare the WhatsApp
 * link. If saving fails, no WhatsApp link is ever returned to the browser.
 */
export async function submitBookingEnquiry(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  // honeypot: real visitors never fill this hidden field
  if (text(formData, "website")) return { status: "error", message: GENERIC_ERROR };

  const parsed = bookingEnquirySchema.safeParse({
    resortId: text(formData, "resortId"),
    roomTypeId: text(formData, "roomTypeId"),
    checkIn: text(formData, "checkIn"),
    checkOut: text(formData, "checkOut"),
    adults: text(formData, "adults"),
    children: text(formData, "children"),
    units: text(formData, "units"),
    fullName: text(formData, "fullName"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    specialRequests: text(formData, "specialRequests"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const input = parsed.data;

  // Prices and limits are re-read from the database; nothing sent by the browser is trusted.
  const resortResult = await getResortBySlug(text(formData, "resortSlug"));
  const resort = resortResult.data;
  if (!resort || resort.id !== input.resortId) {
    return { status: "error", message: "This resort is not available for enquiries right now." };
  }
  const room = resort.rooms.find((r) => r.id === input.roomTypeId);
  if (!room) {
    return { status: "error", message: "Please select an accommodation.", fieldErrors: { roomTypeId: "Please select an accommodation" } };
  }
  if (input.units > room.total_units) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: { units: `Only ${room.total_units} available in total` } };
  }
  if (input.adults + input.children > room.max_capacity * input.units) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: { adults: `Maximum ${room.max_capacity} guests per unit. Add more units or reduce guests.` },
    };
  }

  const estimate = calculateEstimate({
    room,
    rules: room.pricingRules,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    adults: input.adults,
    children: input.children,
    units: input.units,
  });

  const saved = await createEnquiry({
    type: "resort_booking",
    fullName: input.fullName,
    phone: input.phone,
    email: input.email || null,
    resortId: resort.id,
    roomTypeId: room.id,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    adults: input.adults,
    children: input.children,
    units: input.units,
    estimate,
    message: input.specialRequests || null,
  });
  if (!saved.ok) {
    if (!saved.userFacing) console.error("[enquiry] save failed:", saved.error);
    return { status: "error", message: saved.userFacing ? saved.error : GENERIC_ERROR };
  }

  const whatsappUrl = buildWhatsAppUrl(
    buildBookingMessage({
      resortName: resort.display_name,
      roomName: room.name,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      adults: input.adults,
      children: input.children,
      units: input.units,
      estimatedAmount: estimate?.total ?? null,
      reference: saved.reference,
      customerName: input.fullName,
      phone: `+${input.phone}`,
    }),
  );

  return { status: "success", reference: saved.reference, whatsappUrl };
}

/** General enquiry from the homepage and contact page. Same save-first rule. */
export async function submitGeneralEnquiry(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  if (text(formData, "website")) return { status: "error", message: GENERIC_ERROR };

  const parsed = generalEnquirySchema.safeParse({
    fullName: text(formData, "fullName"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    message: text(formData, "message"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const input = parsed.data;

  const saved = await createEnquiry({
    type: "general",
    fullName: input.fullName,
    phone: input.phone,
    email: input.email || null,
    message: input.message,
  });
  if (!saved.ok) {
    if (!saved.userFacing) console.error("[enquiry] save failed:", saved.error);
    return { status: "error", message: saved.userFacing ? saved.error : GENERIC_ERROR };
  }

  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralMessage({
      reference: saved.reference,
      customerName: input.fullName,
      phone: `+${input.phone}`,
      message: input.message,
    }),
  );
  return { status: "success", reference: saved.reference, whatsappUrl };
}
