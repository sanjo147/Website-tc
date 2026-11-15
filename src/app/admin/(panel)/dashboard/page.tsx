import Link from "next/link";
import { AdminPage, EmptyRow, EnquiryStatusBadge, Panel, tableClass, tdClass, thClass } from "@/components/admin/AdminUi";
import { buttonClass } from "@/components/shared/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDateTime } from "@/lib/format";
import { adminEnquiryCounts, adminListEnquiries } from "@/services/enquiry-service";
import { adminListResorts } from "@/services/resort-service";

export default async function DashboardPage() {
  const { sb } = await requireAdmin();
  const [resorts, counts, recent] = await Promise.all([
    adminListResorts(sb),
    adminEnquiryCounts(sb),
    adminListEnquiries(sb, undefined, 6),
  ]);
  const published = resorts.filter((r) => r.status === "published").length;
  const drafts = resorts.filter((r) => r.status === "draft").length;
  const rooms = resorts.reduce((n, r) => n + r.roomCount, 0);

  const stats = [
    { label: "Published resorts", value: published, href: "/admin/resorts" },
    { label: "Drafts", value: drafts, href: "/admin/resorts" },
    { label: "Room types", value: rooms, href: "/admin/rooms" },
    { label: "New enquiries", value: counts.new ?? 0, href: "/admin/enquiries?status=new" },
  ];

  return (
    <AdminPage
      title="Dashboard"
      description="An overview of your listings and customer enquiries."
      actions={<Link href="/admin/resorts/new" className={buttonClass("primary", "md")}>Add a resort</Link>}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-beige-200 bg-ivory-50 p-5 transition-colors hover:border-forest-700">
            <p className="font-display text-5xl text-forest-900">{s.value}</p>
            <p className="mt-1 text-sm text-charcoal-600">{s.label}</p>
          </Link>
        ))}
      </div>

      <Panel title="Latest enquiries" className="mt-8">
        {recent.length === 0 ? (
          <EmptyRow>No enquiries yet. They appear here as soon as a customer submits the form.</EmptyRow>
        ) : (
          <div className="overflow-x-auto">
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>Reference</th>
                  <th className={thClass}>Customer</th>
                  <th className={thClass}>Stay</th>
                  <th className={thClass}>Received</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((e) => (
                  <tr key={e.id}>
                    <td className={tdClass}>
                      <Link href={`/admin/enquiries/${e.id}`} className="font-mono text-forest-800 underline underline-offset-4">{e.reference}</Link>
                    </td>
                    <td className={tdClass}>{e.customer_name}</td>
                    <td className={tdClass}>{e.resort_name ? `${e.resort_name} – ${e.room_name}` : "General enquiry"}</td>
                    <td className={tdClass}>{formatDateTime(e.created_at)}</td>
                    <td className={tdClass}><EnquiryStatusBadge status={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-sm"><Link href="/admin/enquiries" className="text-forest-800 underline underline-offset-4">All enquiries →</Link></p>
      </Panel>
    </AdminPage>
  );
}
