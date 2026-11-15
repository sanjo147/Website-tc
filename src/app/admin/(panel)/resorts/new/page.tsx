import { AdminPage } from "@/components/admin/AdminUi";
import { ResortForm } from "@/components/admin/ResortForm";
import { requireAdmin } from "@/lib/admin/auth";
import { adminListAmenities, adminSuggestResortCode } from "@/services/resort-service";

export default async function NewResortPage() {
  const { sb } = await requireAdmin();
  const [amenities, suggestedCode] = await Promise.all([adminListAmenities(sb), adminSuggestResortCode(sb)]);
  return (
    <AdminPage title="Add a resort" back={{ href: "/admin/resorts", label: "All resorts" }}
      description="New resorts start as drafts. Add rooms and photographs, then publish when ready.">
      <ResortForm amenities={amenities} amenityIds={[]} suggestedCode={suggestedCode} />
    </AdminPage>
  );
}
