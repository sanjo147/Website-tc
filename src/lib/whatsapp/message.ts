import { siteConfig } from "@/lib/config";
import { formatDate, formatINR } from "@/lib/format";

export interface BookingMessageInput {
  resortName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  units: number;
  estimatedAmount: number | null;
  reference: string;
  customerName: string;
  phone: string;
}

/** Keeps user-typed text on one line so it cannot reshape the message. */
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export function buildBookingMessage(i: BookingMessageInput): string {
  return [
    `Hello ${siteConfig.name},`,
    "",
    "I would like to enquire about a resort booking.",
    "",
    `Resort: ${oneLine(i.resortName)}`,
    `Accommodation: ${oneLine(i.roomName)}`,
    `Check-in: ${formatDate(i.checkIn)}`,
    `Check-out: ${formatDate(i.checkOut)}`,
    `Adults: ${i.adults}`,
    `Children: ${i.children}`,
    `Units: ${i.units}`,
    `Estimated amount: ${i.estimatedAmount === null ? "To be confirmed" : formatINR(i.estimatedAmount)}`,
    `Enquiry reference: ${i.reference}`,
    "",
    `Customer: ${oneLine(i.customerName)}`,
    `Phone: ${oneLine(i.phone)}`,
    "",
    "Please confirm availability and payment details.",
  ].join("\n");
}

export function buildGeneralMessage(i: { reference: string; customerName: string; phone: string; message: string }): string {
  return [
    `Hello ${siteConfig.name},`,
    "",
    "I have an enquiry.",
    "",
    i.message.trim().slice(0, 600),
    "",
    `Enquiry reference: ${i.reference}`,
    `Customer: ${oneLine(i.customerName)}`,
    `Phone: ${oneLine(i.phone)}`,
  ].join("\n");
}

/** Plain "chat with us" link with no prefilled text (header and footer icon). */
export function whatsappChatUrl(): string | null {
  return /^\d{8,15}$/.test(siteConfig.whatsappNumber) ? `https://wa.me/${siteConfig.whatsappNumber}` : null;
}

/**
 * wa.me deep link with a URL-encoded, prefilled message.
 * Returns null when no business number is configured.
 */
export function buildWhatsAppUrl(message?: string): string | null {
  const number = siteConfig.whatsappNumber;
  if (!/^\d{8,15}$/.test(number)) return null;
  return message
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${number}`;
}
