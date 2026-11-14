"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteMedia, moveMedia, registerMedia, setCoverMedia, updateMediaDetails } from "@/app/admin/actions";
import { buttonClass } from "@/components/shared/Button";
import { STORAGE_BUCKET } from "@/lib/config";
import { getBrowserClient } from "@/lib/supabase/browser";
import {
  ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MEDIA_CATEGORIES,
  buildStoragePath, mediaUrl,
} from "@/services/media-service";
import type { MediaCategory, ResortMediaRow } from "@/types/database";
import { ConfirmButton, SubmitButton } from "./ConfirmButton";
import { EmptyRow, Panel } from "./AdminUi";

const small = buttonClass("outline", "sm");

export function MediaManager({
  resort,
  rooms,
  media,
}: {
  resort: { id: string; resort_code: string };
  rooms: { id: string; name: string }[];
  media: ResortMediaRow[];
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<MediaCategory>("cover");
  const [roomId, setRoomId] = useState("");
  const [altText, setAltText] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ ok: boolean; text: string }[]>([]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const files = [...(fileInput.current?.files ?? [])];
    if (files.length === 0) return setLog([{ ok: false, text: "Choose at least one file." }]);
    const sb = getBrowserClient();
    if (!sb) return setLog([{ ok: false, text: "Supabase is not configured." }]);

    setBusy(true);
    const results: { ok: boolean; text: string }[] = [];
    for (const file of files) {
      const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
      const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
      if (!isImage && !isVideo) {
        results.push({ ok: false, text: `${file.name}: only JPG, PNG, WebP, AVIF, MP4 or WebM files are accepted.` });
        continue;
      }
      if (file.size > (isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES)) {
        results.push({ ok: false, text: `${file.name}: too large (limit ${isImage ? "8 MB" : "50 MB"}).` });
        continue;
      }
      const targetCategory: MediaCategory = isVideo ? "videos" : category === "videos" ? "facilities" : category;
      const path = buildStoragePath(resort.resort_code, targetCategory, file.type);
      if (!path) {
        results.push({ ok: false, text: `${file.name}: could not build a storage path.` });
        continue;
      }
      const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) {
        results.push({ ok: false, text: `${file.name}: upload failed – ${error.message}` });
        continue;
      }
      const saved = await registerMedia({
        resortId: resort.id,
        roomTypeId: targetCategory === "rooms" && roomId ? roomId : null,
        category: targetCategory,
        storagePath: path,
        mediaType: isVideo ? "video" : "image",
        altText,
      });
      results.push(saved.ok ? { ok: true, text: `${file.name}: uploaded.` } : { ok: false, text: `${file.name}: ${saved.message}` });
      setLog([...results]);
    }
    setLog(results);
    setBusy(false);
    if (fileInput.current) fileInput.current.value = "";
    setAltText("");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Panel title="Upload photographs or video">
        <form onSubmit={upload} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="field-label">Folder</span>
            <select className="field-input" value={category} onChange={(e) => setCategory(e.target.value as MediaCategory)}>
              {MEDIA_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Room (for room photos)</span>
            <select className="field-input" value={roomId} onChange={(e) => setRoomId(e.target.value)} disabled={category !== "rooms"}>
              <option value="">Not linked to a room</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="field-label">Description for screen readers (alt text)</span>
            <input className="field-input" value={altText} onChange={(e) => setAltText(e.target.value)} maxLength={200} placeholder="e.g. Cottage veranda facing the valley" />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="field-label">Files</span>
            <input ref={fileInput} type="file" multiple accept={[...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES].join(",")} className="field-input" />
            <span className="mt-1 block text-xs text-charcoal-400">
              Images up to 8 MB (JPG, PNG, WebP, AVIF). Video up to 50 MB (MP4, WebM). Stored in {resort.resort_code}/{category}/
            </span>
          </label>
          <div className="flex items-end">
            <button type="submit" disabled={busy} className={buttonClass("primary", "md", "w-full")}>
              {busy ? "Uploading…" : "Upload"}
            </button>
          </div>
        </form>
        {log.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm" role="status">
            {log.map((l, i) => (
              <li key={i} className={l.ok ? "text-forest-700" : "text-danger"}>{l.text}</li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={`Media (${media.length})`}>
        {media.length === 0 ? (
          <EmptyRow>No photographs yet. Upload a cover photograph first – it is used on the resort card.</EmptyRow>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {media.map((m, i) => (
              <li key={m.id} className={`border bg-ivory ${m.is_cover ? "border-forest-800" : "border-beige-200"}`}>
                <div className="relative aspect-[4/3] bg-beige-100">
                  {m.media_type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin preview, no optimisation needed
                    <img src={mediaUrl(m.storage_path) ?? ""} alt={m.alt_text} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <video src={mediaUrl(m.storage_path) ?? ""} controls preload="none" className="h-full w-full bg-forest-950" />
                  )}
                  <div className="absolute left-2 top-2 flex gap-1.5">
                    {m.is_cover && <span className="bg-forest-800 px-2 py-0.5 text-xs text-ivory">Cover</span>}
                    <span className="bg-ivory/95 px-2 py-0.5 text-xs text-charcoal">{m.category}</span>
                  </div>
                </div>
                <div className="space-y-3 p-3">
                  <form action={updateMediaDetails} className="space-y-2">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="resort_id" value={resort.id} />
                    <input name="alt_text" defaultValue={m.alt_text} aria-label="Alt text" placeholder="Alt text" maxLength={200} className="field-input min-h-9 py-1.5 text-sm" />
                    <div className="flex gap-2">
                      <select name="room_type_id" defaultValue={m.room_type_id ?? ""} aria-label="Linked room" className="field-input min-h-9 py-1.5 text-sm">
                        <option value="">Whole resort</option>
                        {rooms.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                      <SubmitButton className={small} pendingLabel="…">Save</SubmitButton>
                    </div>
                  </form>
                  <div className="flex flex-wrap gap-2">
                    <form action={moveMedia}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="resort_id" value={resort.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" disabled={i === 0} className={small} aria-label="Move earlier">↑</button>
                    </form>
                    <form action={moveMedia}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="resort_id" value={resort.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" disabled={i === media.length - 1} className={small} aria-label="Move later">↓</button>
                    </form>
                    {m.media_type === "image" && !m.is_cover && (
                      <form action={setCoverMedia}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="resort_id" value={resort.id} />
                        <SubmitButton className={small} pendingLabel="…">Set as cover</SubmitButton>
                      </form>
                    )}
                    <form action={deleteMedia} className="ml-auto">
                      <input type="hidden" name="id" value={m.id} />
                      <ConfirmButton message="Delete this file permanently? This cannot be undone.">Delete</ConfirmButton>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
