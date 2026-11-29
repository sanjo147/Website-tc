import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteResort, deleteRoom } from "@/app/admin/actions";
import { AdminPage, EmptyRow, Panel, ResortStatusBadge, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { MediaManager } from "@/components/admin/MediaManager";
import { ResortForm } from "@/components/admin/ResortForm";
import { buttonClass } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { PRICING_MODEL_LABELS, ROOM_CATEGORY_LABELS, formatINR } from "@/lib/format";
import { UUID_RE } from "@/lib/validations/helpers";
import { adminGetResort, adminListAmenities } from "@/services/resort-service";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; created?: string; saved?: string }>;
};

const TABS = [
  { key: "details", label: "Details" },
  { key: "rooms", label: "Rooms and prices" },
  { key: "media", label: "Photographs" },
];

export default async function EditResortPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { tab: tabParam, created, saved } = await searchParams;
  if (!UUID_RE.test(id)) notFound();
  const { sb } = await requireAdmin();
  const [data, amenities] = await Promise.all([adminGetResort(sb, id), adminListAmenities(sb)]);
  if (!data) notFound();
  const { resort, rooms, media, amenityIds } = data;
  const tab = TABS.some((t) => t.key === tabParam) ? tabParam! : "details";

  return (
    <AdminPage
      title={resort.display_name}
      back={{ href: "/admin/resorts", label: "All resorts" }}
      description={`${resort.resort_code} · ${resort.location}`}
      actions={
        <>
          <ResortStatusBadge status={resort.status} />
          {resort.status === "published" && (
            <Link href={`/resorts/${resort.slug}`} target="_blank" className={buttonClass("outline", "sm")}>View on website</Link>
          )}
        </>
      }
    >
      {created && (
        <p role="status" className="mb-6 border-l-2 border-forest-700 bg-forest-100 px-3 py-2 text-sm text-forest-900">
          Resort created as a draft. Add at least one room and a cover photograph, then set it to Published.
        </p>
      )}
      {saved && (
        <p role="status" className="mb-6 border-l-2 border-forest-700 bg-forest-100 px-3 py-2 text-sm text-forest-900">Room saved.</p>
      )}

      <nav aria-label="Resort sections" className="mb-8 flex gap-1 border-b border-beige-300">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/resorts/${id}?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm ${tab === t.key ? "border-forest-800 font-medium text-forest-900" : "border-transparent text-charcoal-600 hover:text-forest-900"}`}
          >
            {t.label}
            {t.key === "rooms" && ` (${rooms.length})`}
            {t.key === "media" && ` (${media.length})`}
          </Link>
        ))}
      </nav>

      {tab === "details" && (
        <>
          <ResortForm resort={resort} amenities={amenities} amenityIds={amenityIds} />
          <Panel title="Danger zone" className="mt-10 border-danger/30">
            <p className="mb-4 text-sm text-charcoal-600">
              Deleting removes this resort, its rooms and its photographs for good. Past enquiries are kept. To hide a resort without losing it, set it to Draft instead.
            </p>
            <form action={deleteResort}>
              <input type="hidden" name="id" value={resort.id} />
              <ConfirmButton message={`Permanently delete “${resort.display_name}”? This cannot be undone.`}>Delete this resort</ConfirmButton>
            </form>
          </Panel>
        </>
      )}

      {tab === "rooms" && (
        <>
          <div className="mb-5 flex justify-end">
            <Link href={`/admin/resorts/${id}/rooms/new`} className={buttonClass("primary", "md")}>Add a room type</Link>
          </div>
          {rooms.length === 0 ? (
            <EmptyRow>No rooms yet. Add the accommodation options guests can choose from.</EmptyRow>
          ) : (
            <div className="overflow-x-auto border border-beige-200 bg-ivory-50">
              <table className={tableClass}>
                <thead>
                  <tr>
                    <th className={thClass}>Room</th>
                    <th className={thClass}>Capacity</th>
                    <th className={thClass}>Units</th>
                    <th className={thClass}>Price</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.map((r) => (
                    <tr key={r.id}>
                      <td className={tdClass}>
                        <Link href={`/admin/resorts/${id}/rooms/${r.id}`} className="font-medium text-forest-900 underline underline-offset-4">{r.name}</Link>
                        <p className="text-xs text-charcoal-600">{ROOM_CATEGORY_LABELS[r.category]} · {r.ac_status === "ac" ? "AC" : "Non-AC"}</p>
                      </td>
                      <td className={tdClass}>{r.max_capacity}</td>
                      <td className={tdClass}>{r.total_units}</td>
                      <td className={tdClass}>{formatINR(r.base_price)} <span className="text-xs text-charcoal-600">{PRICING_MODEL_LABELS[r.pricing_model]}</span></td>
                      <td className={tdClass}>{r.status === "active" ? "Active" : "Hidden"}</td>
                      <td className={tdClass}>
                        <div className="flex gap-2">
                          <Link href={`/admin/resorts/${id}/rooms/${r.id}`} className={buttonClass("outline", "sm")}>Edit</Link>
                          <form action={deleteRoom}>
                            <input type="hidden" name="id" value={r.id} />
                            <ConfirmButton message={`Delete the room “${r.name}”? Past enquiries are kept.`}>Delete</ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === "media" && (
        <MediaManager resort={{ id: resort.id, resort_code: resort.resort_code }} rooms={rooms.map((r) => ({ id: r.id, name: r.name }))} media={media} />
      )}
    </AdminPage>
  );
}
