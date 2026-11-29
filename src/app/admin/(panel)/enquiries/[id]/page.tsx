import { notFound } from "next/navigation";
import { AdminPage, EnquiryStatusBadge, Panel } from "@/components/admin/AdminUi";
import { EnquiryUpdateForm } from "@/components/admin/EnquiryUpdateForm";
import { ButtonLink } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { ENQUIRY_STATUS_LABELS, formatDate, formatDateTime, formatINR } from "@/lib/format";
import { UUID_RE } from "@/lib/validations/helpers";
import { ENQUIRY_STATUSES, adminGetEnquiry } from "@/services/enquiry-service";
import type { EnquiryStatus } from "@/types/database";

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const { sb } = await requireAdmin();
  const data = await adminGetEnquiry(sb, id);
  if (!data) notFound();
  const { enquiry: e, history } = data;
  const phone = e.customer?.phone ?? "";

  const rows: [string, React.ReactNode][] = [
    ["Customer", e.customer_name],
    ["Phone", phone ? `+${phone}` : "–"],
    ["Email", e.customer?.email ?? "–"],
    ["Resort", e.resort_name ?? "General enquiry"],
    ["Accommodation", e.room_name ?? "–"],
    ["Check-in", e.check_in ? formatDate(e.check_in) : "–"],
    ["Check-out", e.check_out ? formatDate(e.check_out) : "–"],
    ["Guests", e.resort_name ? `${e.adults} adults, ${e.children} children, ${e.units} unit(s)` : "–"],
    ["Estimate", e.estimated_amount !== null ? formatINR(Number(e.estimated_amount)) : "–"],
    ["Received", formatDateTime(e.created_at)],
  ];

  return (
    <AdminPage title={e.reference} back={{ href: "/admin/enquiries", label: "All enquiries" }}
      actions={<><EnquiryStatusBadge status={e.status} />
        {phone && <ButtonLink href={`https://wa.me/${phone}`} variant="outline" size="sm" external>Reply on WhatsApp</ButtonLink>}</>}>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <Panel title="Details">
            <dl className="divide-y divide-beige-200 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-2.5"><dt className="text-charcoal-600">{k}</dt><dd className="text-right">{v}</dd></div>
              ))}
            </dl>
            {e.special_requests && (
              <div className="mt-5 border-t border-beige-200 pt-4">
                <p className="field-label">Customer message / special requests</p>
                <p className="prose-plain text-sm">{e.special_requests}</p>
              </div>
            )}
          </Panel>
          <Panel title="History">
            <ol className="space-y-3 text-sm">
              {history.map((h) => (
                <li key={h.id} className="border-l-2 border-beige-300 pl-3">
                  <p>{h.from_status ? `${ENQUIRY_STATUS_LABELS[h.from_status as EnquiryStatus] ?? h.from_status} → ` : ""}<strong className="font-medium">{ENQUIRY_STATUS_LABELS[h.to_status as EnquiryStatus] ?? h.to_status}</strong></p>
                  {h.note && <p className="text-charcoal-600">{h.note}</p>}
                  <p className="text-xs text-charcoal-400">{formatDateTime(h.created_at)}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <Panel title="Update">
          <EnquiryUpdateForm id={e.id} status={e.status} adminNotes={e.admin_notes ?? ""} statuses={ENQUIRY_STATUSES} />
        </Panel>
      </div>
    </AdminPage>
  );
}
