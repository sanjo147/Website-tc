import Link from "next/link";
import { deleteResort, setResortStatus } from "@/app/admin/actions";
import { AdminPage, EmptyRow, ResortStatusBadge, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { ConfirmButton, SubmitButton } from "@/components/admin/ConfirmButton";
import { buttonClass } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { PROPERTY_TYPE_LABELS } from "@/lib/format";
import { adminListResorts } from "@/services/resort-service";

export default async function AdminResortsPage() {
  const { sb } = await requireAdmin();
  const resorts = await adminListResorts(sb);

  return (
    <AdminPage
      title="Resorts"
      description="Add, edit, publish or remove properties. Only published resorts appear on the website."
      actions={<Link href="/admin/resorts/new" className={buttonClass("primary", "md")}>Add a resort</Link>}
    >
      {resorts.length === 0 ? (
        <EmptyRow>No resorts yet. Click “Add a resort” to create your first listing.</EmptyRow>
      ) : (
        <div className="overflow-x-auto border border-beige-200 bg-ivory-50">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Resort</th>
                <th className={thClass}>Code</th>
                <th className={thClass}>Rooms</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resorts.map((r) => (
                <tr key={r.id}>
                  <td className={tdClass}>
                    <Link href={`/admin/resorts/${r.id}`} className="font-medium text-forest-900 underline underline-offset-4">{r.display_name}</Link>
                    <p className="text-xs text-charcoal-600">{PROPERTY_TYPE_LABELS[r.property_type]} · {r.location}{r.is_featured ? " · Featured" : ""}</p>
                  </td>
                  <td className={`${tdClass} font-mono`}>{r.resort_code}</td>
                  <td className={tdClass}>{r.roomCount}</td>
                  <td className={tdClass}><ResortStatusBadge status={r.status} /></td>
                  <td className={tdClass}>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/resorts/${r.id}`} className={buttonClass("outline", "sm")}>Edit</Link>
                      <form action={setResortStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} />
                        <SubmitButton className={buttonClass("outline", "sm")} pendingLabel="…">
                          {r.status === "published" ? "Unpublish" : "Publish"}
                        </SubmitButton>
                      </form>
                      {r.status === "published" && (
                        <Link href={`/resorts/${r.slug}`} target="_blank" className="text-sm text-forest-800 underline underline-offset-4">View</Link>
                      )}
                      <form action={deleteResort}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message={`Permanently delete “${r.display_name}”, including its rooms and photographs? Existing enquiries are kept. This cannot be undone.`}>
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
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
