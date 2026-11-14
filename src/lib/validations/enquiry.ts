import { z } from "zod";
import { countNights } from "@/lib/pricing/estimate";
import { todayInIST } from "@/lib/format";
import { optionalEmail, optionalText, phone, requiredInt, uuid } from "./helpers";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const fullName = z.string().trim().min(2, "Please enter your name").max(120, "Name is too long");

export const bookingEnquirySchema = z
  .object({
    resortId: uuid,
    roomTypeId: z.string().regex(/^[0-9a-f-]{36}$/i, "Please select an accommodation"),
    checkIn: isoDate,
    checkOut: isoDate,
    adults: requiredInt(1, 100),
    children: requiredInt(0, 100),
    units: requiredInt(1, 50),
    fullName,
    phone,
    email: optionalEmail,
    specialRequests: optionalText(2000),
  })
  .superRefine((v, ctx) => {
    if (v.checkIn < todayInIST()) {
      ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Check-in cannot be in the past" });
    }
    const nights = countNights(v.checkIn, v.checkOut);
    if (nights < 1) {
      ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Check-out must be after check-in" });
    } else if (nights > 60) {
      ctx.addIssue({ code: "custom", path: ["checkOut"], message: "For stays longer than 60 nights, please contact us directly" });
    }
  });

export type BookingEnquiryInput = z.infer<typeof bookingEnquirySchema>;

export const generalEnquirySchema = z.object({
  fullName,
  phone,
  email: optionalEmail,
  message: z.string().trim().min(5, "Please tell us a little about your plans").max(2000, "Message is too long"),
});

export type GeneralEnquiryInput = z.infer<typeof generalEnquirySchema>;
