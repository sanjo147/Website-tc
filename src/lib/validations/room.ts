import { z } from "zod";
import { optionalNumber, optionalText, requiredInt } from "./helpers";

export const ROOM_CATEGORIES = [
  "cottage", "a_frame_cabin", "room", "wooden_hut", "dormitory", "villa", "tent", "treehouse", "other",
] as const;
export const PRICING_MODELS = ["per_person", "per_room", "fixed_package"] as const;

export const roomSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(120),
    category: z.enum(ROOM_CATEGORIES),
    description: optionalText(3000),
    max_capacity: requiredInt(1, 200),
    base_occupancy: requiredInt(1, 200),
    bed_configuration: optionalText(160),
    ac_status: z.enum(["ac", "non_ac"]),
    total_units: requiredInt(1, 500),
    pricing_model: z.enum(PRICING_MODELS),
    base_price: z.preprocess(
      (v) => (v === "" || v === null || v === undefined ? NaN : Number(v)),
      z.number({ message: "Enter a price" }).min(0, "Price cannot be negative").max(9999999, "Price is too large"),
    ),
    extra_guest_price: optionalNumber(0, 9999999),
    status: z.enum(["active", "inactive"]),
    sort_order: requiredInt(0, 100000),
  })
  .superRefine((v, ctx) => {
    if (v.base_occupancy > v.max_capacity) {
      ctx.addIssue({ code: "custom", path: ["base_occupancy"], message: "Cannot be more than the maximum capacity" });
    }
  });

export type RoomInput = z.infer<typeof roomSchema>;
