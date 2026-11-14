"use client";

import { useActionState } from "react";
import { saveRoom, type AdminFormState } from "@/app/admin/actions";
import { Field, fieldProps } from "@/components/forms/Field";
import { ROOM_CATEGORY_LABELS } from "@/lib/format";
import { ROOM_CATEGORIES } from "@/lib/validations/room";
import type { AmenityRow, RoomTypeRow } from "@/types/database";
import { SubmitButton } from "./ConfirmButton";
import { Panel } from "./AdminUi";

const initial: AdminFormState = { ok: false };

export function RoomForm({
  resortId,
  room,
  amenities,
  amenityIds,
}: {
  resortId: string;
  room?: RoomTypeRow;
  amenities: AmenityRow[];
  amenityIds: string[];
}) {
  const [state, action] = useActionState(saveRoom, initial);
  const e = state.fieldErrors ?? {};
  const val = (key: keyof RoomTypeRow, fallback = "") =>
    state.values?.[key] ?? (room?.[key] === null || room?.[key] === undefined ? fallback : String(room[key]));
  const selected = state.selected ?? amenityIds;

  return (
    <form action={action} key={JSON.stringify(state.values ?? "initial")} noValidate className="space-y-6">
      {room && <input type="hidden" name="id" value={room.id} />}
      <input type="hidden" name="resort_id" value={resortId} />

      {state.message && (
        <p role="alert" className="border-l-2 border-danger bg-beige-100 px-3 py-2 text-sm text-danger">{state.message}</p>
      )}

      <Panel title="Accommodation">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" error={e.name} hint="e.g. Private Pool Villa, Twin-Bed Room">
            <input {...fieldProps("name", e.name)} className="field-input" defaultValue={val("name")} />
          </Field>
          <Field label="Category" name="category" error={e.category}>
            <select {...fieldProps("category", e.category)} className="field-input" defaultValue={val("category", "room")}>
              {ROOM_CATEGORIES.map((c) => (
                <option key={c} value={c}>{ROOM_CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </Field>
          <Field label="Description" name="description" optional error={e.description} className="sm:col-span-2">
            <textarea {...fieldProps("description", e.description)} className="field-input min-h-28" defaultValue={val("description")} />
          </Field>
          <Field label="Bed configuration" name="bed_configuration" optional error={e.bed_configuration} hint="e.g. 1 king bed + 1 sofa bed">
            <input {...fieldProps("bed_configuration", e.bed_configuration)} className="field-input" defaultValue={val("bed_configuration")} />
          </Field>
          <Field label="Air conditioning" name="ac_status" error={e.ac_status}>
            <select {...fieldProps("ac_status", e.ac_status)} className="field-input" defaultValue={val("ac_status", "non_ac")}>
              <option value="non_ac">Non-AC</option>
              <option value="ac">AC</option>
            </select>
          </Field>
          <Field label="Maximum capacity (per unit)" name="max_capacity" error={e.max_capacity}>
            <input {...fieldProps("max_capacity", e.max_capacity)} className="field-input" type="number" min={1} defaultValue={val("max_capacity", "2")} />
          </Field>
          <Field label="Number of units" name="total_units" error={e.total_units} hint="How many of this room the property has.">
            <input {...fieldProps("total_units", e.total_units)} className="field-input" type="number" min={1} defaultValue={val("total_units", "1")} />
          </Field>
        </div>
      </Panel>

      <Panel title="Pricing">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Pricing model" name="pricing_model" error={e.pricing_model} className="sm:col-span-2">
            <select {...fieldProps("pricing_model", e.pricing_model)} className="field-input" defaultValue={val("pricing_model", "per_room")}>
              <option value="per_room">Per room / unit, per night</option>
              <option value="per_person">Per person, per night</option>
              <option value="fixed_package">Fixed package price for the whole stay</option>
            </select>
          </Field>
          <Field label="Base price (₹)" name="base_price" error={e.base_price} hint="Per unit per night, per adult per night, or per package – matching the model above.">
            <input {...fieldProps("base_price", e.base_price)} className="field-input" inputMode="decimal" defaultValue={val("base_price")} />
          </Field>
          <Field label="Adults included in the base price" name="base_occupancy" error={e.base_occupancy} hint="Not used for per-person pricing.">
            <input {...fieldProps("base_occupancy", e.base_occupancy)} className="field-input" type="number" min={1} defaultValue={val("base_occupancy", "2")} />
          </Field>
          <Field label="Extra guest price (₹)" name="extra_guest_price" optional error={e.extra_guest_price} hint="Per extra adult. Leave empty if it is confirmed case by case.">
            <input {...fieldProps("extra_guest_price", e.extra_guest_price)} className="field-input" inputMode="decimal" defaultValue={val("extra_guest_price")} />
          </Field>
        </div>
      </Panel>

      <Panel title="Room amenities">
        <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map((a) => (
            <label key={a.id} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" name="amenityIds" value={a.id} defaultChecked={selected.includes(a.id)} className="h-4 w-4 accent-forest-800" />
              {a.name}
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="Visibility">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Status" name="status" error={e.status}>
            <select {...fieldProps("status", e.status)} className="field-input" defaultValue={val("status", "active")}>
              <option value="active">Active (bookable)</option>
              <option value="inactive">Inactive (hidden)</option>
            </select>
          </Field>
          <Field label="Display order" name="sort_order" error={e.sort_order} hint="Lower numbers appear first.">
            <input {...fieldProps("sort_order", e.sort_order)} className="field-input" type="number" min={0} defaultValue={val("sort_order", "0")} />
          </Field>
        </div>
      </Panel>

      <SubmitButton>{room ? "Save room" : "Add room"}</SubmitButton>
    </form>
  );
}
