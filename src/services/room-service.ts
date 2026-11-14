import type { SupabaseClient } from "@supabase/supabase-js";
import type { RoomTypeRow } from "@/types/database";

export interface AdminRoomListItem extends RoomTypeRow {
  resort: { id: string; display_name: string; resort_code: string } | null;
}

/** Every room type across all resorts, for the admin overview. */
export async function adminListRooms(sb: SupabaseClient): Promise<AdminRoomListItem[]> {
  const { data, error } = await sb
    .from("room_types")
    .select("*, resort:resorts(id, display_name, resort_code)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return ((data ?? []) as AdminRoomListItem[]).map((r) => ({
    ...r,
    base_price: Number(r.base_price),
    extra_guest_price: r.extra_guest_price === null ? null : Number(r.extra_guest_price),
  }));
}

export async function adminGetRoom(sb: SupabaseClient, id: string) {
  const { data: room, error } = await sb.from("room_types").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!room) return null;
  const { data: links } = await sb.from("room_type_amenities").select("amenity_id").eq("room_type_id", id);
  return {
    room: {
      ...(room as RoomTypeRow),
      base_price: Number(room.base_price),
      extra_guest_price: room.extra_guest_price === null ? null : Number(room.extra_guest_price),
    } as RoomTypeRow,
    amenityIds: (links ?? []).map((l) => l.amenity_id as string),
  };
}

/** Replaces the amenity links of a resort or a room with the given set. */
export async function replaceAmenityLinks(
  sb: SupabaseClient,
  table: "resort_amenities" | "room_type_amenities",
  ownerColumn: "resort_id" | "room_type_id",
  ownerId: string,
  amenityIds: string[],
): Promise<string | null> {
  const del = await sb.from(table).delete().eq(ownerColumn, ownerId);
  if (del.error) return del.error.message;
  if (amenityIds.length === 0) return null;
  const ins = await sb.from(table).insert(amenityIds.map((amenity_id) => ({ [ownerColumn]: ownerId, amenity_id })));
  return ins.error?.message ?? null;
}
