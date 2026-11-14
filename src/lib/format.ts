import type { PricingModel, PropertyType, RoomCategory, EnquiryStatus } from "@/types/database";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatINR(amount: number): string {
  return inr.format(amount);
}

/** "2026-12-24" -> "24 Dec 2026" (no timezone shifting) */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

/** "14:00:00" -> "2:00 PM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Today's date in India, as YYYY-MM-DD. */
export function todayInIST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ROOM_CATEGORY_LABELS: Record<RoomCategory, string> = {
  cottage: "Private cottage",
  a_frame_cabin: "A-frame cabin",
  room: "Room",
  wooden_hut: "Wooden hut",
  dormitory: "Dormitory",
  villa: "Villa",
  tent: "Tent",
  treehouse: "Treehouse",
  other: "Other stay",
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  resort: "Resort",
  homestay: "Homestay",
  villa: "Villa",
  cottage: "Cottage",
  camp: "Camp",
  treehouse: "Treehouse stay",
  plantation_stay: "Plantation stay",
  other: "Stay",
};

export const PRICING_MODEL_LABELS: Record<PricingModel, string> = {
  per_person: "per person / night",
  per_room: "per unit / night",
  fixed_package: "per package",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  availability_confirmed: "Availability confirmed",
  awaiting_payment: "Awaiting payment",
  confirmed: "Booking confirmed",
  cancelled: "Cancelled",
  closed: "Closed",
};
