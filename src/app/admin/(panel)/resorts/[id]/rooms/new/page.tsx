import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminUi";
import { RoomForm } from "@/components/admin/RoomForm";
import { requireAdmin } from "@/lib/admin/auth";
import { UUID_RE } from "@/lib/validations/helpers";
import { adminListAmenities } from "@/services/resort-service";

export default async function NewRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  const { sb } = await requireAdmin();
  const { data: resort } = await sb.from("resorts").select("display_name").eq("id", id).maybeSingle();
  if (!resort) notFound();
  const amenities = await adminListAmenities(sb);
  return (
    <AdminPage title="Add a room type" description={resort.display_name as string}
      back={{ href: `/admin/resorts/${id}?tab=rooms`, label: "Back to rooms" }}>
      <RoomForm resortId={id} amenities={amenities} amenityIds={[]} />
    </AdminPage>
  );
}
