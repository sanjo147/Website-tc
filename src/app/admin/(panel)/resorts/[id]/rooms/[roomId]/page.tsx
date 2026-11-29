import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminUi";
import { RoomForm } from "@/components/admin/RoomForm";
import { requireAdmin } from "@/lib/admin/auth";
import { UUID_RE } from "@/lib/validations/helpers";
import { adminListAmenities } from "@/services/resort-service";
import { adminGetRoom } from "@/services/room-service";

export default async function EditRoomPage({ params }: { params: Promise<{ id: string; roomId: string }> }) {
  const { id, roomId } = await params;
  if (!UUID_RE.test(id) || !UUID_RE.test(roomId)) notFound();
  const { sb } = await requireAdmin();
  const [data, amenities] = await Promise.all([adminGetRoom(sb, roomId), adminListAmenities(sb)]);
  if (!data || data.room.resort_id !== id) notFound();
  return (
    <AdminPage title={data.room.name} description="Edit this accommodation option and its price."
      back={{ href: `/admin/resorts/${id}?tab=rooms`, label: "Back to rooms" }}>
      <RoomForm resortId={id} room={data.room} amenities={amenities} amenityIds={data.amenityIds} />
    </AdminPage>
  );
}
