/**
 * Row types mirroring supabase/migrations. Keep in sync when the schema changes.
 */
export type ResortStatus = "draft" | "published" | "archived";
export type PropertyType =
  | "resort" | "homestay" | "villa" | "cottage" | "camp" | "treehouse" | "plantation_stay" | "other";
export type RoomCategory =
  | "cottage" | "a_frame_cabin" | "room" | "wooden_hut" | "dormitory" | "villa" | "tent" | "treehouse" | "other";
export type PricingModel = "per_person" | "per_room" | "fixed_package";
export type AcStatus = "ac" | "non_ac";
export type MediaCategory = "cover" | "rooms" | "facilities" | "activities" | "videos";
export type EnquiryStatus =
  | "new" | "contacted" | "availability_confirmed" | "awaiting_payment" | "confirmed" | "cancelled" | "closed";
export type EnquiryType = "resort_booking" | "general";

export interface ResortRow {
  id: string;
  resort_code: string;
  display_name: string;
  internal_name: string;
  slug: string;
  property_type: PropertyType;
  short_description: string;
  description: string;
  location: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  check_in_time: string;
  check_out_time: string;
  activities: string;
  policies: string;
  status: ResortStatus;
  is_featured: boolean;
  sort_order: number;
  partner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoomTypeRow {
  id: string;
  resort_id: string;
  name: string;
  category: RoomCategory;
  description: string;
  max_capacity: number;
  base_occupancy: number;
  bed_configuration: string;
  ac_status: AcStatus;
  total_units: number;
  pricing_model: PricingModel;
  base_price: number;
  extra_guest_price: number | null;
  status: "active" | "inactive";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PricingRuleRow {
  id: string;
  room_type_id: string;
  name: string;
  rule_type: "seasonal" | "weekend" | "date_override";
  start_date: string | null;
  end_date: string | null;
  days_of_week: number[] | null;
  price: number;
  extra_guest_price: number | null;
  priority: number;
  is_active: boolean;
}

export interface AmenityRow {
  id: string;
  code: string;
  name: string;
  category: string;
  is_filterable: boolean;
  sort_order: number;
}

export interface ResortMediaRow {
  id: string;
  resort_id: string;
  room_type_id: string | null;
  media_type: "image" | "video";
  category: MediaCategory;
  storage_bucket: string;
  storage_path: string;
  alt_text: string;
  is_cover: boolean;
  sort_order: number;
  created_at: string;
}

export interface CustomerRow {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  created_at: string;
}

export interface EnquiryRow {
  id: string;
  reference: string;
  enquiry_type: EnquiryType;
  customer_id: string;
  customer_name: string;
  resort_id: string | null;
  room_type_id: string | null;
  resort_name: string | null;
  room_name: string | null;
  check_in: string | null;
  check_out: string | null;
  adults: number;
  children: number;
  units: number;
  estimated_amount: number | null;
  estimate_breakdown: unknown;
  special_requests: string | null;
  status: EnquiryStatus;
  admin_notes: string | null;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface EnquiryStatusHistoryRow {
  id: string;
  enquiry_id: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface TestimonialRow {
  id: string;
  customer_name: string;
  customer_place: string | null;
  quote: string;
  resort_id: string | null;
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  role: "owner" | "admin" | "editor";
  is_active: boolean;
}
