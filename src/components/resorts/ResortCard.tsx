import Link from "next/link";
import { ButtonLink } from "@/components/shared/Button";
import { PinIcon } from "@/components/shared/Icons";
import { MediaImage } from "@/components/shared/MediaImage";
import { PRICING_MODEL_LABELS, PROPERTY_TYPE_LABELS, ROOM_CATEGORY_LABELS, formatINR } from "@/lib/format";
import type { ResortListItem } from "@/types/resort";

export function ResortCard({ resort, priority = false }: { resort: ResortListItem; priority?: boolean }) {
  const href = `/resorts/${resort.slug}`;
  const categories = [...new Set(resort.rooms.map((r) => ROOM_CATEGORY_LABELS[r.category]))];
  const amenities = resort.amenities.slice(0, 4);

  return (
    <article className="group flex h-full flex-col border border-beige-200 bg-ivory-50">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-beige-100" tabIndex={-1} aria-hidden="true">
        <MediaImage
          path={resort.coverPath}
          alt={resort.display_name}
          seed={resort.resort_code}
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-olive-600">{PROPERTY_TYPE_LABELS[resort.property_type]}</p>
        <h3 className="mt-2 text-[1.75rem] text-forest-900">
          <Link href={href} className="hover:text-forest-700">{resort.display_name}</Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-charcoal-600">
          <PinIcon className="h-4 w-4 shrink-0 text-olive-600" />
          {resort.location}, Wayanad
        </p>

        {resort.short_description && (
          <p className="mt-4 line-clamp-2 text-sm text-charcoal-600">{resort.short_description}</p>
        )}

        {categories.length > 0 && (
          <p className="mt-4 text-sm text-charcoal">
            <span className="text-charcoal-400">Stay in: </span>
            {categories.join(" · ")}
          </p>
        )}

        {amenities.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-charcoal-600">
            {amenities.map((a) => (
              <li key={a.id} className="before:mr-1.5 before:text-olive-500 before:content-['—']">{a.name}</li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-6">
          <div className="border-t border-beige-200 pt-5">
            {resort.startingPrice ? (
              <p className="text-sm text-charcoal-600">
                From{" "}
                <span className="font-display text-2xl font-semibold text-forest-900">
                  {formatINR(resort.startingPrice.amount)}
                </span>{" "}
                {PRICING_MODEL_LABELS[resort.startingPrice.model]}
              </p>
            ) : (
              <p className="text-sm text-charcoal-600">Price on enquiry</p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <ButtonLink href={href} variant="outline" size="sm" className="min-h-11">View Resort</ButtonLink>
              <ButtonLink href={`${href}#booking`} size="sm" className="min-h-11">Check Availability</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
