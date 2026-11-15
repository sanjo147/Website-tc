import Link from "next/link";
import { AdminPage, EmptyRow, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { buttonClass } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { PRICING_MODEL_LABELS, ROOM_CATEGORY_LABELS, formatINR } from "@/lib/format";
import { adminListRooms } from "@/services/room-service";

export default async function AdminRoomsPage() {
  const { sb } = await requireAdmin();
  const rooms = await adminListRooms(sb);
  return (
    <AdminPage title="Rooms and prices" description="Every accommodation option across all resorts. Add new rooms from inside a resort.">
      {rooms.length === 0 ? (
        <EmptyRow>No rooms yet. <Link href="/admin/resorts" className="underline">Open a resort</Link> to add its accommodation.</EmptyRow>
      ) : (
        <div className="overflow-x-auto border border-beige-200 bg-ivory-50">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Room</th>
                <th className={thClass}>Resort</th>
                <th className={thClass}>Price</th>
                <th className={thClass}>Status</th>
                <th className={thClass} />
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className={tdClass}>{r.name}<p className="text-xs text-charcoal-600">{ROOM_CATEGORY_LABELS[r.category]}</p></td>
                  <td className={tdClass}>{r.resort?.display_name}</td>
                  <td className={tdClass}>{formatINR(r.base_price)} <span className="text-xs text-charcoal-600">{PRICING_MODEL_LABELS[r.pricing_model]}</span></td>
                  <td className={tdClass}>{r.status === "active" ? "Active" : "Hidden"}</td>
                  <td className={tdClass}>
                    <Link href={`/admin/resorts/${r.resort_id}/rooms/${r.id}`} className={buttonClass("outline", "sm")}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminPage>
  );
}
