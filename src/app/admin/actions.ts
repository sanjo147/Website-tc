"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { STORAGE_BUCKET } from "@/lib/config";
import { requireAdmin } from "@/lib/admin/auth";
import { slugify } from "@/lib/format";
import { getServerClient } from "@/lib/supabase/server";
import { UUID_RE, fieldErrors } from "@/lib/validations/helpers";
import { resortSchema } from "@/lib/validations/resort";
import { roomSchema } from "@/lib/validations/room";
import { ENQUIRY_STATUSES } from "@/services/enquiry-service";
import { MEDIA_CATEGORIES, isValidStoragePath } from "@/services/media-service";
import { replaceAmenityLinks } from "@/services/room-service";
import type { EnquiryStatus, MediaCategory } from "@/types/database";

export interface AdminFormState {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** submitted values, echoed back so the form keeps them after a validation error */
  values?: Record<string, string>;
  selected?: string[];
}

const text = (formData: FormData, key: string) => {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
};
const uuids = (formData: FormData, key: string) =>
  formData.getAll(key).filter((v): v is string => typeof v === "string" && UUID_RE.test(v));
const echo = (formData: FormData) => {
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && k !== "amenityIds") values[k] = v;
  return values;
};

/** Public pages are cached for a few minutes; refresh them as soon as an admin changes something. */
function refreshSite() {
  revalidatePath("/", "layout");
}

const friendly = (message: string, code?: string) => {
  if (code === "23505") {
    if (message.includes("slug")) return "Another resort already uses this web address (slug).";
    if (message.includes("resort_code")) return "Another resort already uses this resort code.";
    if (message.includes("room_types_resort_name")) return "This resort already has a room with that name.";
    return "That value is already in use.";
  }
  if (code === "42501") return "You do not have permission to do that.";
  return `Could not save: ${message}`;
};

// ───────────────────────── auth ─────────────────────────
export async function signIn(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  if (!email || !password) return { ok: false, message: "Enter your email and password.", values: { email } };

  const sb = await getServerClient();
  if (!sb) return { ok: false, message: "Supabase is not configured yet. See README.md." };

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    return { ok: false, message: "This user's email is not confirmed yet. In Supabase, open Authentication > Users, and confirm the user (or recreate it with Auto Confirm ticked).", values: { email } };
  }
  if (error && error.status && error.status >= 500) {
    return { ok: false, message: "Supabase could not be reached just now. Try again in a moment.", values: { email } };
  }
  if (error || !data.user) return { ok: false, message: "Incorrect email or password.", values: { email } };

  const { data: admin } = await sb
    .from("admin_users")
    .select("id")
    .eq("user_id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();
  if (!admin) {
    await sb.auth.signOut();
    return { ok: false, message: "This account does not have admin access.", values: { email } };
  }
  redirect("/admin/dashboard");
}

export async function signOut() {
  const sb = await getServerClient();
  await sb?.auth.signOut();
  redirect("/admin/login");
}

// ───────────────────────── resorts ─────────────────────────
export async function saveResort(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const amenityIds = uuids(formData, "amenityIds");
  const keep = { values: echo(formData), selected: amenityIds };

  const parsed = resortSchema.safeParse({
    ...Object.fromEntries(formData.entries()),
    slug: text(formData, "slug").trim() || slugify(text(formData, "display_name")),
    is_featured: formData.get("is_featured") === "on",
  });
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error), ...keep };
  }
  const v = parsed.data;
  const row = {
    ...v,
    address: v.address || null,
    contact_name: v.contact_name || null,
    contact_phone: v.contact_phone || null,
    contact_email: v.contact_email || null,
  };

  let resortId = id;
  if (id) {
    if (!UUID_RE.test(id)) return { ok: false, message: "Invalid resort." };
    const { error } = await sb.from("resorts").update(row).eq("id", id);
    if (error) return { ok: false, message: friendly(error.message, error.code), ...keep };
  } else {
    const { data, error } = await sb.from("resorts").insert(row).select("id").single();
    if (error || !data) return { ok: false, message: friendly(error?.message ?? "Unknown error", error?.code), ...keep };
    resortId = data.id as string;
  }

  const linkError = await replaceAmenityLinks(sb, "resort_amenities", "resort_id", resortId, amenityIds);
  if (linkError) return { ok: false, message: `Resort saved, but amenities could not be updated: ${linkError}`, ...keep };

  refreshSite();
  if (!id) redirect(`/admin/resorts/${resortId}?tab=rooms&created=1`);
  return { ok: true, message: "Resort saved." };
}

export async function setResortStatus(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID_RE.test(id) || !["draft", "published", "archived"].includes(status)) return;
  await sb.from("resorts").update({ status }).eq("id", id);
  refreshSite();
}

export async function deleteResort(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID_RE.test(id)) return;
  // remove the files first; database rows for rooms and media cascade with the resort
  const { data: media } = await sb.from("resort_media").select("storage_path").eq("resort_id", id);
  const paths = (media ?? []).map((m) => m.storage_path as string);
  if (paths.length > 0) await sb.storage.from(STORAGE_BUCKET).remove(paths);
  const { error } = await sb.from("resorts").delete().eq("id", id);
  if (error) throw new Error(friendly(error.message, error.code));
  refreshSite();
  redirect("/admin/resorts");
}

// ───────────────────────── rooms ─────────────────────────
export async function saveRoom(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const resortId = text(formData, "resort_id");
  const amenityIds = uuids(formData, "amenityIds");
  const keep = { values: echo(formData), selected: amenityIds };
  if (!UUID_RE.test(resortId)) return { ok: false, message: "Choose a resort for this room.", ...keep };

  const parsed = roomSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error), ...keep };
  }

  let roomId = id;
  if (id) {
    if (!UUID_RE.test(id)) return { ok: false, message: "Invalid room." };
    const { error } = await sb.from("room_types").update(parsed.data).eq("id", id);
    if (error) return { ok: false, message: friendly(error.message, error.code), ...keep };
  } else {
    const { data, error } = await sb.from("room_types").insert({ ...parsed.data, resort_id: resortId }).select("id").single();
    if (error || !data) return { ok: false, message: friendly(error?.message ?? "Unknown error", error?.code), ...keep };
    roomId = data.id as string;
  }

  const linkError = await replaceAmenityLinks(sb, "room_type_amenities", "room_type_id", roomId, amenityIds);
  if (linkError) return { ok: false, message: `Room saved, but amenities could not be updated: ${linkError}`, ...keep };

  refreshSite();
  redirect(`/admin/resorts/${resortId}?tab=rooms&saved=1`);
}

export async function deleteRoom(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID_RE.test(id)) return;
  const { error } = await sb.from("room_types").delete().eq("id", id);
  if (error) throw new Error(friendly(error.message, error.code));
  refreshSite();
  revalidatePath("/admin", "layout");
}

// ───────────────────────── media ─────────────────────────
export async function registerMedia(input: {
  resortId: string;
  roomTypeId: string | null;
  category: MediaCategory;
  storagePath: string;
  mediaType: "image" | "video";
  altText: string;
}): Promise<{ ok: boolean; message?: string }> {
  const { sb } = await requireAdmin();
  if (!UUID_RE.test(input.resortId) || (input.roomTypeId && !UUID_RE.test(input.roomTypeId))) {
    return { ok: false, message: "Invalid resort or room." };
  }
  if (!MEDIA_CATEGORIES.some((c) => c.value === input.category)) return { ok: false, message: "Invalid category." };

  const { data: resort } = await sb.from("resorts").select("resort_code").eq("id", input.resortId).maybeSingle();
  if (!resort || !isValidStoragePath(input.storagePath, resort.resort_code as string)) {
    return { ok: false, message: "The file is not in this resort's folder." };
  }

  const { data: existing } = await sb.from("resort_media").select("sort_order, is_cover").eq("resort_id", input.resortId);
  const nextOrder = (existing ?? []).reduce((m, r) => Math.max(m, r.sort_order as number), 0) + 10;
  const hasCover = (existing ?? []).some((r) => r.is_cover);

  const { error } = await sb.from("resort_media").insert({
    resort_id: input.resortId,
    room_type_id: input.roomTypeId,
    media_type: input.mediaType,
    category: input.category,
    storage_path: input.storagePath,
    alt_text: input.altText.trim().slice(0, 200),
    sort_order: nextOrder,
    // the first photo uploaded to "cover" becomes the cover automatically
    is_cover: input.category === "cover" && input.mediaType === "image" && !hasCover,
  });
  if (error) {
    await sb.storage.from(STORAGE_BUCKET).remove([input.storagePath]); // do not leave an orphan file
    return { ok: false, message: friendly(error.message, error.code) };
  }
  refreshSite();
  revalidatePath(`/admin/resorts/${input.resortId}`);
  return { ok: true };
}

export async function setCoverMedia(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const resortId = text(formData, "resort_id");
  if (!UUID_RE.test(id) || !UUID_RE.test(resortId)) return;
  // only one cover is allowed per resort (unique index), so clear first
  await sb.from("resort_media").update({ is_cover: false }).eq("resort_id", resortId).eq("is_cover", true);
  await sb.from("resort_media").update({ is_cover: true }).eq("id", id).eq("resort_id", resortId).eq("media_type", "image");
  refreshSite();
  revalidatePath(`/admin/resorts/${resortId}`);
}

export async function moveMedia(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const resortId = text(formData, "resort_id");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  if (!UUID_RE.test(id) || !UUID_RE.test(resortId)) return;

  const { data } = await sb.from("resort_media").select("id").eq("resort_id", resortId).order("sort_order").order("created_at");
  const ids = (data ?? []).map((m) => m.id as string);
  const from = ids.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  // renumber the whole list so the order is always clean: 10, 20, 30 …
  await Promise.all(ids.map((mediaId, i) => sb.from("resort_media").update({ sort_order: (i + 1) * 10 }).eq("id", mediaId)));
  refreshSite();
  revalidatePath(`/admin/resorts/${resortId}`);
}

export async function updateMediaDetails(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  const resortId = text(formData, "resort_id");
  const roomTypeId = text(formData, "room_type_id");
  if (!UUID_RE.test(id) || !UUID_RE.test(resortId)) return;
  await sb
    .from("resort_media")
    .update({
      alt_text: text(formData, "alt_text").trim().slice(0, 200),
      room_type_id: UUID_RE.test(roomTypeId) ? roomTypeId : null,
    })
    .eq("id", id)
    .eq("resort_id", resortId);
  refreshSite();
  revalidatePath(`/admin/resorts/${resortId}`);
}

export async function deleteMedia(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID_RE.test(id)) return;
  const { data: media } = await sb.from("resort_media").select("resort_id, storage_path").eq("id", id).maybeSingle();
  if (!media) return;
  const { error: storageError } = await sb.storage.from(STORAGE_BUCKET).remove([media.storage_path as string]);
  if (storageError) throw new Error(`Could not delete the file: ${storageError.message}`);
  await sb.from("resort_media").delete().eq("id", id);
  refreshSite();
  revalidatePath(`/admin/resorts/${media.resort_id}`);
}

// ───────────────────────── enquiries ─────────────────────────
export async function updateEnquiry(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { sb, user } = await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") as EnquiryStatus;
  const note = text(formData, "note").trim().slice(0, 1000);
  if (!UUID_RE.test(id) || !ENQUIRY_STATUSES.includes(status)) return { ok: false, message: "Invalid enquiry or status." };

  const { data: current } = await sb.from("enquiries").select("status").eq("id", id).maybeSingle();
  if (!current) return { ok: false, message: "Enquiry not found." };

  const { error } = await sb
    .from("enquiries")
    .update({ status, admin_notes: text(formData, "admin_notes").trim().slice(0, 4000) || null })
    .eq("id", id);
  if (error) return { ok: false, message: friendly(error.message, error.code) };

  // status changes are logged by a database trigger; a typed note is added as its own entry
  if (note) {
    await sb.from("enquiry_status_history").insert({
      enquiry_id: id,
      from_status: current.status,
      to_status: status,
      note,
      changed_by: user.id,
    });
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Enquiry updated." };
}
