/**
 * Online payments – NOT ENABLED in phase 1.
 *
 * Bookings are confirmed by the team over WhatsApp. This module only fixes the
 * shape a future Razorpay integration must fit, so it can be added without
 * touching the enquiry flow. There is deliberately no fake implementation.
 *
 * When enabling Razorpay later:
 *   1. Add a `payments` table (enquiry_id, provider, order_id, payment_id, amount,
 *      kind 'advance' | 'full', status, raw webhook payload) in a new migration.
 *   2. Create orders and verify signatures on the server only (route handlers),
 *      using RAZORPAY_KEY_SECRET from server-side environment variables.
 *   3. Use Razorpay Checkout so card details never touch this website.
 *   4. Mark an enquiry as paid only from a verified webhook, never from the browser.
 */
export type PaymentKind = "advance" | "full";
export type PaymentStatus = "created" | "pending" | "paid" | "failed" | "refunded";

export interface PaymentOrder {
  provider: "razorpay";
  orderId: string;
  amount: number;
  currency: "INR";
  kind: PaymentKind;
}

export interface PaymentProvider {
  createOrder(input: { enquiryReference: string; amount: number; kind: PaymentKind }): Promise<PaymentOrder>;
  verifyWebhook(rawBody: string, signature: string): Promise<{ orderId: string; paymentId: string; status: PaymentStatus }>;
}

export const paymentsEnabled = false;

export function getPaymentProvider(): PaymentProvider | null {
  return null;
}
