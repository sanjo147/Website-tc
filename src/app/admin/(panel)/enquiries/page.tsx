import Link from "next/link";
import { AdminPage, EmptyRow, EnquiryStatusBadge, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/auth";
import { ENQUIRY_STATUS_LABELS, formatDate, formatDateTime } from "@/lib/format";
import { ENQUIRY_STATUSES, adminListEnquiries } from "@/services/enquiry-service";
import type { EnquiryStatus } from "@/types/database";

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: param } = await searchParams;
  const status = ENQUIRY_STATUSES.includes(param as EnquiryStatus) ? (param as EnquiryStatus) : undefined;
  const { sb } = await requireAdmin();
  const enquiries = await adminListEnquiries(sb, status);

  return (
    <AdminPage title="Enquiries" description="Customer enquiries from the website. Each was saved before the customer was sent to WhatsApp.">
      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[{ key: "", label: "All" }, ...ENQUIRY_STATUSES.map((s) => ({ key: s, label: ENQUIRY_STATUS_LABELS[s] }))].map((f) => (
          <Link key={f.key} href={f.key ? `/admin/enquiries?status=${f.key}` : "/admin/enquiries"}
            className={`border px-3 py-1.5 ${(status ?? "") === f.key ? "border-forest-800 bg-forest-800 text-ivory" : "border-beige-300 text-charcoal-600 hover:border-forest-700"}`}>
            {f.label}
          </Link>
        ))}
      </nav>
      {enquiries.length === 0 ? (
        <EmptyRow>No enquiries{status ? " with this status" : " yet"}.</EmptyRow>
      ) : (
        <div className="overflow-x-auto border border-beige-200 bg-ivory-50">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Reference</th><th className={thClass}>Customer</th><th className={thClass}>Stay</th>
                <th className={thClass}>Dates</th><th className={thClass}>Estimate</th><th className={thClass}>Received</th><th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id}>
                  <td className={tdClass}><Link href={`/admin/enquiries/${e.id}`} className="font-mono text-forest-800 underline underline-offset-4">{e.reference}</Link></td>
                  <td className={tdClass}>{e.customer_name}<p className="text-xs text-charcoal-600">+{e.customer?.phone}</p></td>
                  <td className={tdClass}>{e.resort_name ? <>{e.resort_name}<p className="text-xs text-charcoal-600">{e.room_name}</p></> : "General enquiry"}</td>
                  <td className={tdClass}>{e.check_in && e.check_out ? `${formatDate(e.check_in)} – ${formatDate(e.check_out)}` : "–"}</td>
                  <td className={tdClass}>{e.estimated_amount !== null ? `₹${Number(e.estimated_amount).toLocaleString("en-IN")}` : "–"}</td>
                  <td className={tdClass}>{formatDateTime(e.created_at)}</td>
                  <td className={tdClass}><EnquiryStatusBadge status={e.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminPage>
  );
}
