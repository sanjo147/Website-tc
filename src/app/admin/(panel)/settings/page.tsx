import { AdminPage, Panel } from "@/components/admin/AdminUi";
import { requireAdmin } from "@/lib/admin/auth";
import { siteConfig } from "@/lib/config";

export default async function SettingsPage() {
  const { admin } = await requireAdmin();
  const waNumber = siteConfig.whatsappNumber;
  const rows: [string, string][] = [
    ["Signed in as", `${admin.email} (${admin.role})`],
    ["WhatsApp business number", waNumber ? `+${waNumber}` : "Not set – set NEXT_PUBLIC_WHATSAPP_NUMBER"],
    ["Contact email", siteConfig.contactEmail || "Not set – set NEXT_PUBLIC_CONTACT_EMAIL"],
    ["Hero video", siteConfig.heroVideoUrl || "None – animated landscape is shown"],
    ["Online payments", "Not enabled (WhatsApp booking only)"],
  ];
  return (
    <AdminPage title="Settings" description="Site-wide values come from environment variables, so they are never editable by mistake from the website.">
      <Panel title="Current configuration">
        <dl className="divide-y divide-beige-200 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap justify-between gap-4 py-3"><dt className="text-charcoal-600">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-charcoal-600">
          To change these, edit <code>.env.local</code> (or the Vercel environment variables) and restart. To add another admin, create the user in Supabase Auth, then add a row for them in the <code>admin_users</code> table.
        </p>
      </Panel>
    </AdminPage>
  );
}
