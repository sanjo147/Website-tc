import { buttonClass } from "@/components/shared/Button";
import { BedIcon, CheckIcon, UsersIcon } from "@/components/shared/Icons";
import { MediaImage } from "@/components/shared/MediaImage";
import { PRICING_MODEL_LABELS, ROOM_CATEGORY_LABELS, formatINR } from "@/lib/format";
import type { RoomDetail } from "@/types/resort";

const EXTRA_LABEL = {
  per_room: "per extra adult / night",
  fixed_package: "per extra adult",
  per_person: "",
} as const;

export function RoomCard({
  room,
  resortCode,
  selected,
  onSelect,
}: {
  room: RoomDetail;
  resortCode: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const photos = room.media.filter((m) => m.media_type === "image");
  return (
    <article
      className={`grid border bg-ivory-50 transition-colors sm:grid-cols-[minmax(0,15rem)_1fr] ${
        selected ? "border-forest-800 ring-1 ring-forest-800" : "border-beige-200"
      }`}
    >
      <div className="relative aspect-[4/3] bg-beige-100 sm:aspect-auto sm:min-h-full">
        <MediaImage
          path={photos[0]?.storage_path}
          alt={photos[0]?.alt_text || room.name}
          seed={`${resortCode}-${room.name}`}
          sizes="(min-width: 640px) 240px, 100vw"
        />
        {photos.length > 1 && (
          <span className="absolute bottom-2 right-2 bg-forest-950/80 px-2 py-1 text-xs text-ivory">
            {photos.length} photos
          </span>
        )}
      </div>

      <div className="flex flex-col p-6">
        <p className="eyebrow text-olive-600">
          {ROOM_CATEGORY_LABELS[room.category]} · {room.ac_status === "ac" ? "AC" : "Non-AC"}
        </p>
        <h3 className="mt-2 text-[1.75rem] text-forest-900">{room.name}</h3>
        {room.description && <p className="mt-2 text-sm text-charcoal-600">{room.description}</p>}

        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-charcoal">
          <li className="flex items-center gap-2">
            <UsersIcon className="h-4 w-4 text-olive-600" /> Sleeps up to {room.max_capacity}
          </li>
          {room.bed_configuration && (
            <li className="flex items-center gap-2">
              <BedIcon className="h-4 w-4 text-olive-600" /> {room.bed_configuration}
            </li>
          )}
        </ul>

        {room.amenities.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-charcoal-600">
            {room.amenities.map((a) => (
              <li key={a.id} className="flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 text-olive-600" /> {a.name}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-beige-200 pt-5 max-sm:mt-5">
          <div>
            <p className="text-sm text-charcoal-600">
              <span className="font-display text-[1.75rem] font-semibold text-forest-900">{formatINR(room.base_price)}</span>{" "}
              {PRICING_MODEL_LABELS[room.pricing_model]}
            </p>
            {room.pricing_model !== "per_person" && (
              <p className="text-xs text-charcoal-600">
                Includes {room.base_occupancy} {room.base_occupancy === 1 ? "adult" : "adults"}
                {room.extra_guest_price !== null && (
                  <> · {formatINR(room.extra_guest_price)} {EXTRA_LABEL[room.pricing_model]}</>
                )}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            className={buttonClass(selected ? "primary" : "outline", "sm", "min-h-11 px-5")}
          >
            {selected ? (
              <>
                <CheckIcon /> Selected
              </>
            ) : (
              "Select this room"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
