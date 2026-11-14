import type { SupabaseClient } from "@supabase/supabase-js";
import { getPublicClient } from "@/lib/supabase/public";
import type { CustomerRow, EnquiryRow, EnquiryStatus, EnquiryStatusHistoryRow, EnquiryType } from "@/types/database";
import type { Estimate } from "@/types/booking";

export interface CreateEnquiryInput {
  type: EnquiryType;
  fullName: string;
  phone: string;
  email: string | null;
  resortId?: string;
  roomTypeId?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  units?: number;
  estimate?: Estimate | null;
  message: string | null;
}

export type CreateEnquiryResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; userFacing: boolean };

/**
 * Saves an enquiry through the create_enquiry() database function, which
 * validates the request again and returns the unique reference.
 * The website has no other way to write customer data.
 */
export async function createEnquiry(input: CreateEnquiryInput): Promise<CreateEnquiryResult> {
  const sb = getPublicClient();
  if (!sb) return { ok: false, error: "The enquiry service is not configured yet.", userFacing: true };

  const { data, error } = await sb.rpc("create_enquiry", {
    p_enquiry_type: input.type,
    p_full_name: input.fullName,
    p_phone: input.phone,
    p_email: input.email,
    p_resort_id: input.resortId ?? null,
    p_room_type_id: input.roomTypeId ?? null,
    p_check_in: input.checkIn ?? null,
    p_check_out: input.checkOut ?? null,
    p_adults: input.adults ?? 1,
    p_children: input.children ?? 0,
    p_units: input.units ?? 1,
    p_estimated_amount: input.estimate?.total ?? null,
    p_estimate_breakdown: input.estimate ?? null,
    p_special_requests: input.message,
  });

  if (error) {
    // 22023 = a validation message raised deliberately by create_enquiry()
    return { ok: false, error: error.message, userFacing: error.code === "22023" };
  }
  if (typeof data !== "string" || !data) return { ok: false, error: "No reference returned", userFacing: false };
  return { ok: true, reference: data };
}

// ---------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------
export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "new", "contacted", "availability_confirmed", "awaiting_payment", "confirmed", "cancelled", "closed",
];

export interface AdminEnquiry extends EnquiryRow {
  customer: Pick<CustomerRow, "id" | "full_name" | "phone" | "email"> | null;
}

export async function adminListEnquiries(sb: SupabaseClient, status?: EnquiryStatus, limit = 200): Promise<AdminEnquiry[]> {
  let query = sb
    .from("enquiries")
    .select("*, customer:customers(id, full_name, phone, email)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminEnquiry[];
}

export async function adminGetEnquiry(sb: SupabaseClient, id: string) {
  const { data, error } = await sb
    .from("enquiries")
    .select("*, customer:customers(id, full_name, phone, email)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const { data: history } = await sb
    .from("enquiry_status_history")
    .select("*")
    .eq("enquiry_id", id)
    .order("created_at", { ascending: true });
  return { enquiry: data as AdminEnquiry, history: (history ?? []) as EnquiryStatusHistoryRow[] };
}

export async function adminEnquiryCounts(sb: SupabaseClient): Promise<Record<string, number>> {
  const { data } = await sb.from("enquiries").select("status");
  const counts: Record<string, number> = { total: 0 };
  for (const row of data ?? []) {
    counts.total += 1;
    counts[row.status as string] = (counts[row.status as string] ?? 0) + 1;
  }
  return counts;
}
