import Link from "next/link";
import { AdminPage, EmptyRow, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { buttonClass } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminMediaPage() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("resorts").select("id, display_name, resort_code, resort_media(count)").order("resort_code");
  const rows = (data ?? []) as { id: string; display_name: string; resort_code: string; resort_media: { count: number }[] }[];
  return (
    <AdminPage title="Media" description="Upload photographs, choose cover photos and set their order from each resort's Photographs tab.">
      {rows.length === 0 ? (
        <EmptyRow>Add a resort first, then upload its photographs.</EmptyRow>
      ) : (
        <div className="overflow-x-auto border border-beige-200 bg-ivory-50">
          <table className={tableClass}>
            <thead>
              <tr><th className={thClass}>Resort</th><th className={thClass}>Folder</th><th className={thClass}>Files</th><th className={thClass} /></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={tdClass}>{r.display_name}</td>
                  <td className={`${tdClass} font-mono`}>{r.resort_code}/</td>
                  <td className={tdClass}>{r.resort_media?.[0]?.count ?? 0}</td>
                  <td className={tdClass}><Link href={`/admin/resorts/${r.id}?tab=media`} className={buttonClass("outline", "sm")}>Manage photographs</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminPage>
  );
}
