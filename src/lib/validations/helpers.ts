import { z } from "zod";

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const uuid = z.string().regex(UUID_RE, "Invalid selection");

/** Trimmed text that may be left empty. */
export const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() : ""), z.string().max(max, `Maximum ${max} characters`));

/** Number field where an empty input means "not set". */
export const optionalNumber = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number({ message: "Enter a number" }).min(min, `Minimum ${min}`).max(max, `Maximum ${max}`).nullable(),
  );

export const requiredInt = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? NaN : Number(v)),
    z.number({ message: "Enter a number" }).int("Whole numbers only").min(min, `Minimum ${min}`).max(max, `Maximum ${max}`),
  );

/** Digits only, 8–15 long. Ten-digit numbers are treated as Indian mobile numbers. */
export function normalisePhone(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export const phone = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .transform(normalisePhone)
  .refine((v) => /^\d{8,15}$/.test(v), "Enter a valid phone number, with country code if outside India");

export const optionalEmail = z.preprocess(
  (v) => (typeof v === "string" ? v.trim().toLowerCase() : ""),
  z.union([z.literal(""), z.string().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Enter a valid email address").max(200)]),
);

/** First message per field, keyed by field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
