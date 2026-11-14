import { z } from "zod";
import { optionalEmail, optionalNumber, optionalText, requiredInt } from "./helpers";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Use 24-hour time, e.g. 14:00");

export const PROPERTY_TYPES = [
  "resort", "homestay", "villa", "cottage", "camp", "treehouse", "plantation_stay", "other",
] as const;
export const RESORT_STATUSES = ["draft", "published", "archived"] as const;

export const resortSchema = z.object({
  resort_code: z.string().trim().toUpperCase().regex(/^TR\d{3,}$/, "Use the format TR001"),
  display_name: z.string().trim().min(2, "Public name is required").max(120),
  internal_name: z.string().trim().min(2, "Internal name is required").max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only")
    .max(100),
  property_type: z.enum(PROPERTY_TYPES),
  short_description: optionalText(240),
  description: optionalText(6000),
  location: z.string().trim().min(2, "Location is required").max(80),
  address: optionalText(300),
  latitude: optionalNumber(-90, 90),
  longitude: optionalNumber(-180, 180),
  contact_name: optionalText(120),
  contact_phone: optionalText(40),
  contact_email: optionalEmail,
  check_in_time: time,
  check_out_time: time,
  activities: optionalText(3000),
  policies: optionalText(3000),
  status: z.enum(RESORT_STATUSES),
  is_featured: z.boolean(),
  sort_order: requiredInt(0, 100000),
});

export type ResortInput = z.infer<typeof resortSchema>;
