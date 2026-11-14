import type { SupabaseClient } from "@supabase/supabase-js";
import { getPublicClient } from "@/lib/supabase/public";
import type {
  AmenityRow, PricingRuleRow, ResortMediaRow, ResortRow, RoomTypeRow, TestimonialRow,
} from "@/types/database";
import type {
  PublicResort, ResortDetail, ResortFilters, ResortListItem, RoomDetail, ServiceResult, StartingPrice,
} from "@/types/resort";

/** Only these columns are granted to the public role (see the security migration). */
const PUBLIC_RESORT_COLUMNS =
  "id, resort_code, display_name, slug, property_type, short_description, description, location, address, " +
  "latitude, longitude, check_in_time, check_out_time, activities, policies, is_featured, sort_order, created_at";
const AMENITY_COLUMNS = "id, code, name, category, is_filterable, sort_order";

const notConfigured = <T>(data: T): ServiceResult<T> => ({ configured: false, error: null, data });
const failed = <T>(data: T, error: string): ServiceResult<T> => ({ configured: true, error, data });
const ok = <T>(data: T): ServiceResult<T> => ({ configured: true, error: null, data });

const numeric = (room: RoomTypeRow): RoomTypeRow => ({
  ...room,
  base_price: Number(room.base_price),
  extra_guest_price: room.extra_guest_price === null ? null : Number(room.extra_guest_price),
});

function startingPrice(rooms: RoomTypeRow[]): StartingPrice | null {
  if (rooms.length === 0) return null;
  const cheapest = rooms.reduce((a, b) => (b.base_price < a.base_price ? b : a));
  return { amount: cheapest.base_price, model: cheapest.pricing_model };
}

const bySort = (a: AmenityRow, b: AmenityRow) => a.sort_order - b.sort_order;

interface AmenityLink<K extends string> {
  amenities: AmenityRow | null;
  resort_id?: string;
  room_type_id?: string;
  key?: K;
}

async function loadAmenityLinks(sb: SupabaseClient, resortIds: string[], roomIds: string[]) {
  const [resortLinks, roomLinks] = await Promise.all([
    sb.from("resort_amenities").select(`resort_id, amenities(${AMENITY_COLUMNS})`).in("resort_id", resortIds),
    roomIds.length
      ? sb.from("room_type_amenities").select(`room_type_id, amenities(${AMENITY_COLUMNS})`).in("room_type_id", roomIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const byResort = new Map<string, AmenityRow[]>();
  for (const l of (resortLinks.data ?? []) as unknown as AmenityLink<"r">[]) {
    if (l.amenities && l.resort_id) byResort.set(l.resort_id, [...(byResort.get(l.resort_id) ?? []), l.amenities]);
  }
  const byRoom = new Map<string, AmenityRow[]>();
  for (const l of (roomLinks.data ?? []) as unknown as AmenityLink<"m">[]) {
    if (l.amenities && l.room_type_id) byRoom.set(l.room_type_id, [...(byRoom.get(l.room_type_id) ?? []), l.amenities]);
  }
  return { byResort, byRoom };
}

/** All published resorts with their active rooms, amenities and cover photo. */
export async function listPublishedResorts(): Promise<ServiceResult<ResortListItem[]>> {
  const sb = getPublicClient();
  if (!sb) return notConfigured([]);

  const { data, error } = await sb
    .from("resorts")
    .select(PUBLIC_RESORT_COLUMNS)
    .eq("status", "published")
    .order("sort_order")
    .order("display_name");
  if (error) return failed([], error.message);
  const resorts = (data ?? []) as unknown as PublicResort[];
  if (resorts.length === 0) return ok([]);

  const ids = resorts.map((r) => r.id);
  const [roomsRes, coversRes] = await Promise.all([
    sb.from("room_types").select("*").in("resort_id", ids).eq("status", "active").order("sort_order").order("name"),
    sb.from("resort_media").select("resort_id, storage_path").in("resort_id", ids).eq("is_cover", true),
  ]);
  if (roomsRes.error) return failed([], roomsRes.error.message);
  const rooms = ((roomsRes.data ?? []) as RoomTypeRow[]).map(numeric);
  const { byResort, byRoom } = await loadAmenityLinks(sb, ids, rooms.map((r) => r.id));
  const covers = new Map((coversRes.data ?? []).map((c) => [c.resort_id as string, c.storage_path as string]));

  return ok(
    resorts.map((resort) => {
      const resortRooms = rooms.filter((r) => r.resort_id === resort.id);
      const amenities = [...(byResort.get(resort.id) ?? [])].sort(bySort);
      const roomCodes = resortRooms.flatMap((r) => (byRoom.get(r.id) ?? []).map((a) => a.code));
      return {
        ...resort,
        rooms: resortRooms,
        amenities,
        amenityCodes: [...new Set([...amenities.map((a) => a.code), ...roomCodes])],
        coverPath: covers.get(resort.id) ?? null,
        startingPrice: startingPrice(resortRooms),
      };
    }),
  );
}

/** Pure filtering + sorting, applied on the server to the published list. */
export function applyResortFilters(list: ResortListItem[], f: ResortFilters): ResortListItem[] {
  const filtered = list.filter((r) => {
    if (f.location && r.location !== f.location) return false;
    if (f.category && !r.rooms.some((room) => room.category === f.category)) return false;
    if (f.ac && !r.rooms.some((room) => room.ac_status === f.ac)) return false;
    if (f.amenities.some((code) => !r.amenityCodes.includes(code))) return false;
    if (f.minPrice !== undefined || f.maxPrice !== undefined) {
      // a resort matches when at least one of its rooms falls inside the range
      const inRange = r.rooms.some(
        (room) =>
          (f.minPrice === undefined || room.base_price >= f.minPrice) &&
          (f.maxPrice === undefined || room.base_price <= f.maxPrice),
      );
      if (!inRange) return false;
    }
    return true;
  });

  const price = (r: ResortListItem) => r.startingPrice?.amount ?? Number.POSITIVE_INFINITY;
  switch (f.sort) {
    case "price_asc":
      return filtered.sort((a, b) => price(a) - price(b));
    case "price_desc":
      return filtered.sort((a, b) => (b.startingPrice?.amount ?? -1) - (a.startingPrice?.amount ?? -1));
    case "newest":
      return filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));
    default:
      return filtered.sort(
        (a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order,
      );
  }
}

/** One published resort with everything the detail page needs. */
export async function getResortBySlug(slug: string): Promise<ServiceResult<ResortDetail | null>> {
  const sb = getPublicClient();
  if (!sb) return notConfigured(null);
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return ok(null);

  const { data, error } = await sb
    .from("resorts")
    .select(PUBLIC_RESORT_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) return failed(null, error.message);
  if (!data) return ok(null);
  const resort = data as unknown as PublicResort;

  const [roomsRes, mediaRes] = await Promise.all([
    sb.from("room_types").select("*").eq("resort_id", resort.id).eq("status", "active").order("sort_order").order("name"),
    sb.from("resort_media").select("*").eq("resort_id", resort.id).order("sort_order").order("created_at"),
  ]);
  if (roomsRes.error) return failed(null, roomsRes.error.message);
  const rooms = ((roomsRes.data ?? []) as RoomTypeRow[]).map(numeric);
  const media = (mediaRes.data ?? []) as ResortMediaRow[];
  const roomIds = rooms.map((r) => r.id);

  const [{ byResort, byRoom }, rulesRes] = await Promise.all([
    loadAmenityLinks(sb, [resort.id], roomIds),
    roomIds.length
      ? sb.from("pricing_rules").select("*").in("room_type_id", roomIds).eq("is_active", true)
      : Promise.resolve({ data: [] }),
  ]);
  const rules = (rulesRes.data ?? []) as PricingRuleRow[];

  const detailedRooms: RoomDetail[] = rooms.map((room) => ({
    ...room,
    amenities: [...(byRoom.get(room.id) ?? [])].sort(bySort),
    media: media.filter((m) => m.room_type_id === room.id),
    pricingRules: rules.filter((r) => r.room_type_id === room.id),
  }));
  const amenities = [...(byResort.get(resort.id) ?? [])].sort(bySort);

  return ok({
    ...resort,
    rooms: detailedRooms,
    media,
    amenities,
    amenityCodes: [...new Set([...amenities.map((a) => a.code), ...detailedRooms.flatMap((r) => r.amenities.map((a) => a.code))])],
    coverPath: media.find((m) => m.is_cover)?.storage_path ?? null,
    startingPrice: startingPrice(rooms),
  });
}

export async function listFilterAmenities(): Promise<AmenityRow[]> {
  const sb = getPublicClient();
  if (!sb) return [];
  const { data } = await sb.from("amenities").select(AMENITY_COLUMNS).eq("is_filterable", true).order("sort_order");
  return (data ?? []) as AmenityRow[];
}

/** Only testimonials that are both verified and published are readable by the public role. */
export async function listVerifiedTestimonials(): Promise<TestimonialRow[]> {
  const sb = getPublicClient();
  if (!sb) return [];
  const { data } = await sb
    .from("testimonials")
    .select("id, customer_name, customer_place, quote, resort_id, created_at")
    .eq("is_verified", true)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(6);
  return (data ?? []) as TestimonialRow[];
}

// ---------------------------------------------------------------------
// Admin (runs with the signed-in admin's session; RLS still applies)
// ---------------------------------------------------------------------
export interface AdminResortListItem extends ResortRow {
  roomCount: number;
  enquiryCount: number;
}

export async function adminListResorts(sb: SupabaseClient): Promise<AdminResortListItem[]> {
  const { data, error } = await sb
    .from("resorts")
    .select("*, room_types(count), enquiries(count)")
    .order("sort_order")
    .order("display_name");
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => {
    const { room_types, enquiries, ...resort } = r as ResortRow & {
      room_types: { count: number }[];
      enquiries: { count: number }[];
    };
    return { ...resort, roomCount: room_types?.[0]?.count ?? 0, enquiryCount: enquiries?.[0]?.count ?? 0 };
  });
}

export async function adminGetResort(sb: SupabaseClient, id: string) {
  const { data: resort, error } = await sb.from("resorts").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!resort) return null;
  const [rooms, media, links] = await Promise.all([
    sb.from("room_types").select("*").eq("resort_id", id).order("sort_order").order("name"),
    sb.from("resort_media").select("*").eq("resort_id", id).order("sort_order").order("created_at"),
    sb.from("resort_amenities").select("amenity_id").eq("resort_id", id),
  ]);
  return {
    resort: resort as ResortRow,
    rooms: ((rooms.data ?? []) as RoomTypeRow[]).map(numeric),
    media: (media.data ?? []) as ResortMediaRow[],
    amenityIds: (links.data ?? []).map((l) => l.amenity_id as string),
  };
}

export async function adminListAmenities(sb: SupabaseClient): Promise<AmenityRow[]> {
  const { data } = await sb.from("amenities").select(AMENITY_COLUMNS).order("sort_order");
  return (data ?? []) as AmenityRow[];
}

/** Next free code in the TR001, TR002 … sequence. */
export async function adminSuggestResortCode(sb: SupabaseClient): Promise<string> {
  const { data } = await sb.from("resorts").select("resort_code");
  const max = (data ?? []).reduce((m, r) => Math.max(m, parseInt(String(r.resort_code).slice(2), 10) || 0), 0);
  return `TR${String(max + 1).padStart(3, "0")}`;
}
