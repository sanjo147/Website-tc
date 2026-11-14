import type { PricingRuleRow, RoomTypeRow } from "@/types/database";
import type { Estimate, EstimateLine } from "@/types/booking";
import { formatINR } from "@/lib/format";

export interface EstimateInput {
  room: Pick<RoomTypeRow, "pricing_model" | "base_price" | "extra_guest_price" | "base_occupancy">;
  rules: PricingRuleRow[];
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  children: number;
  units: number;
}

const DAY_MS = 86_400_000;

function parseDate(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d);
  return Number.isNaN(t) ? null : t;
}

export function countNights(checkIn: string, checkOut: string): number {
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
  if (a === null || b === null) return 0;
  return Math.max(0, Math.round((b - a) / DAY_MS));
}

/** The nightly rate for one date: highest-priority matching rule, else the base price. */
function rateForNight(t: number, base: { price: number; extra: number | null }, rules: PricingRuleRow[]) {
  const iso = new Date(t).toISOString().slice(0, 10);
  const isoDow = ((new Date(t).getUTCDay() + 6) % 7) + 1; // 1 = Monday … 7 = Sunday
  const match = rules
    .filter(
      (r) =>
        r.is_active &&
        (!r.start_date || r.start_date <= iso) &&
        (!r.end_date || r.end_date >= iso) &&
        (!r.days_of_week || r.days_of_week.length === 0 || r.days_of_week.includes(isoDow)),
    )
    .sort((a, b) => b.priority - a.priority)[0];
  return match
    ? { price: Number(match.price), extra: match.extra_guest_price === null ? base.extra : Number(match.extra_guest_price) }
    : base;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Estimated cost of a stay. It is only an estimate: availability, child rates
 * and any seasonal changes are confirmed by the team before a booking is made.
 *
 * Pricing models
 *   per_room       price × units × nights, plus extra-adult charge above base occupancy
 *   per_person     price × adults × nights
 *   fixed_package  price × units for the whole stay, plus extra-adult charge
 */
export function calculateEstimate(input: EstimateInput): Estimate | null {
  const { room, rules, adults, children, units } = input;
  const start = parseDate(input.checkIn);
  const nights = countNights(input.checkIn, input.checkOut);
  if (start === null || nights < 1 || adults < 1 || units < 1) return null;

  const base = {
    price: Number(room.base_price),
    extra: room.extra_guest_price === null ? null : Number(room.extra_guest_price),
  };
  const extraAdults = Math.max(0, adults - room.base_occupancy * units);
  const lines: EstimateLine[] = [];
  const notes: string[] = [];
  let extraPriceUnknown = false;

  if (room.pricing_model === "fixed_package") {
    lines.push({
      label: `Package × ${plural(units, "unit")} (${plural(nights, "night")})`,
      amount: base.price * units,
    });
    if (extraAdults > 0) {
      if (base.extra !== null) {
        lines.push({ label: `${plural(extraAdults, "extra adult")} × ${formatINR(base.extra)}`, amount: base.extra * extraAdults });
      } else extraPriceUnknown = true;
    }
  } else {
    // group consecutive nights by rate so seasonal prices show as separate lines
    const groups = new Map<string, { price: number; extra: number | null; nights: number }>();
    for (let i = 0; i < nights; i++) {
      const rate = rateForNight(start + i * DAY_MS, base, rules);
      const key = `${rate.price}|${rate.extra}`;
      const g = groups.get(key) ?? { ...rate, nights: 0 };
      g.nights += 1;
      groups.set(key, g);
    }
    for (const g of groups.values()) {
      if (room.pricing_model === "per_person") {
        lines.push({
          label: `${plural(adults, "adult")} × ${plural(g.nights, "night")} × ${formatINR(g.price)}`,
          amount: g.price * adults * g.nights,
        });
      } else {
        lines.push({
          label: `${plural(units, "unit")} × ${plural(g.nights, "night")} × ${formatINR(g.price)}`,
          amount: g.price * units * g.nights,
        });
        if (extraAdults > 0) {
          if (g.extra !== null) {
            lines.push({
              label: `${plural(extraAdults, "extra adult")} × ${plural(g.nights, "night")} × ${formatINR(g.extra)}`,
              amount: g.extra * extraAdults * g.nights,
            });
          } else extraPriceUnknown = true;
        }
      }
    }
  }

  if (extraPriceUnknown) notes.push("Charges for extra guests are not included and will be confirmed by our team.");
  if (children > 0) notes.push("Children are not included in this estimate. Child rates are confirmed by our team.");
  notes.push("Taxes, if applicable, are confirmed with your booking.");

  const total = Math.round(lines.reduce((sum, l) => sum + l.amount, 0) * 100) / 100;
  return { nights, lines, total, notes };
}
