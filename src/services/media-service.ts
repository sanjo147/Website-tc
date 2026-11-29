import { STORAGE_BUCKET } from "@/lib/config";
import { supabaseUrl } from "@/lib/supabase/env";
import type { MediaCategory } from "@/types/database";

export const MEDIA_CATEGORIES: { value: MediaCategory; label: string }[] = [
  { value: "cover", label: "Cover" },
  { value: "rooms", label: "Rooms" },
  { value: "facilities", label: "Facilities" },
  { value: "activities", label: "Activities" },
  { value: "videos", label: "Videos" },
];

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

/** Public URL of a file in the resort-media bucket. */
export function mediaUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath) return null;
  // paths starting with "/" are files in the website's public folder (used by the demo listings)
  if (storagePath.startsWith("/")) return storagePath;
  if (!supabaseUrl) return null;
  const encoded = storagePath.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${encoded}`;
}

/**
 * Storage path for a new upload: <RESORT_CODE>/<category>/<random>.<ext>
 * The file name is generated, never taken from the user's file.
 */
export function buildStoragePath(resortCode: string, category: MediaCategory, mimeType: string): string | null {
  const ext = EXTENSIONS[mimeType];
  if (!ext || !/^TR\d{3,}$/.test(resortCode)) return null;
  return `${resortCode}/${category}/${crypto.randomUUID()}.${ext}`;
}

export function isValidStoragePath(path: string, resortCode: string): boolean {
  return new RegExp(`^${resortCode}/(cover|rooms|facilities|activities|videos)/[A-Za-z0-9._-]+$`).test(path);
}
