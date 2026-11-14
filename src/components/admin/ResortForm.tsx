"use client";

import { useActionState } from "react";
import { saveResort, type AdminFormState } from "@/app/admin/actions";
import { Field, fieldProps } from "@/components/forms/Field";
import { PROPERTY_TYPE_LABELS } from "@/lib/format";
import { PROPERTY_TYPES } from "@/lib/validations/resort";
import type { AmenityRow, ResortRow } from "@/types/database";
import { SubmitButton } from "./ConfirmButton";
import { Panel } from "./AdminUi";

const initial: AdminFormState = { ok: false };

export function ResortForm({
  resort,
  amenities,
  amenityIds,
  suggestedCode,
}: {
  resort?: ResortRow;
  amenities: AmenityRow[];
  amenityIds: string[];
  suggestedCode?: string;
}) {
  const [state, action] = useActionState(saveResort, initial);
  const e = state.fieldErrors ?? {};
  // after a validation error, show what the admin typed rather than the saved values
  const val = (key: keyof ResortRow, fallback = "") =>
    state.values?.[key] ?? (resort?.[key] === null || resort?.[key] === undefined ? fallback : String(resort[key]));
  const selected = state.selected ?? amenityIds;
  const featured = state.values ? state.values.is_featured === "on" : (resort?.is_featured ?? false);
  const formKey = JSON.stringify(state.values ?? resort?.updated_at ?? "new");

  return (
    <form action={action} key={formKey} noValidate className="space-y-6">
      {resort && <input type="hidden" name="id" value={resort.id} />}

      {state.message && (
        <p role="status" className={`border-l-2 px-3 py-2 text-sm ${state.ok ? "border-forest-700 bg-forest-100 text-forest-900" : "border-danger bg-beige-100 text-danger"}`}>
          {state.message}
        </p>
      )}

      <Panel title="Public listing">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Public display name" name="display_name" error={e.display_name}>
            <input {...fieldProps("display_name", e.display_name)} className="field-input" defaultValue={val("display_name")} />
          </Field>
          <Field label="Web address (slug)" name="slug" error={e.slug} hint="Leave empty to create it from the name. Used in /resorts/your-slug">
            <input {...fieldProps("slug", e.slug)} className="field-input" defaultValue={val("slug")} />
          </Field>
          <Field label="Property type" name="property_type" error={e.property_type}>
            <select {...fieldProps("property_type", e.property_type)} className="field-input" defaultValue={val("property_type", "resort")}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>{PROPERTY_TYPE_LABELS[t]}</option>
              ))}
            </select>
          </Field>
          <Field label="Location (town or area)" name="location" error={e.location} hint="e.g. Vythiri, Meppadi, Kalpetta. Used by the location filter.">
            <input {...fieldProps("location", e.location)} className="field-input" defaultValue={val("location")} />
          </Field>
          <Field label="Short description" name="short_description" error={e.short_description} hint="One or two sentences shown on the resort card." className="sm:col-span-2">
            <textarea {...fieldProps("short_description", e.short_description)} className="field-input min-h-20" maxLength={240} defaultValue={val("short_description")} />
          </Field>
          <Field label="Full description" name="description" error={e.description} className="sm:col-span-2">
            <textarea {...fieldProps("description", e.description)} className="field-input min-h-40" defaultValue={val("description")} />
          </Field>
        </div>
      </Panel>

      <Panel title="Location and timings">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Address" name="address" optional error={e.address} className="sm:col-span-2">
            <input {...fieldProps("address", e.address)} className="field-input" defaultValue={val("address")} />
          </Field>
          <Field label="Latitude" name="latitude" optional error={e.latitude} hint="e.g. 11.685400">
            <input {...fieldProps("latitude", e.latitude)} className="field-input" inputMode="decimal" defaultValue={val("latitude")} />
          </Field>
          <Field label="Longitude" name="longitude" optional error={e.longitude} hint="e.g. 76.132000">
            <input {...fieldProps("longitude", e.longitude)} className="field-input" inputMode="decimal" defaultValue={val("longitude")} />
          </Field>
          <Field label="Check-in time" name="check_in_time" error={e.check_in_time}>
            <input {...fieldProps("check_in_time", e.check_in_time)} className="field-input" type="time" defaultValue={val("check_in_time", "14:00").slice(0, 5)} />
          </Field>
          <Field label="Check-out time" name="check_out_time" error={e.check_out_time}>
            <input {...fieldProps("check_out_time", e.check_out_time)} className="field-input" type="time" defaultValue={val("check_out_time", "11:00").slice(0, 5)} />
          </Field>
        </div>
      </Panel>

      <Panel title="Amenities">
        <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map((a) => (
            <label key={a.id} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" name="amenityIds" value={a.id} defaultChecked={selected.includes(a.id)} className="h-4 w-4 accent-forest-800" />
              {a.name}
              {a.is_filterable && <span className="text-xs text-charcoal-400">(filter)</span>}
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="Activities and policies">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Activities" name="activities" optional error={e.activities} hint="One per line.">
            <textarea {...fieldProps("activities", e.activities)} className="field-input min-h-36" defaultValue={val("activities")} />
          </Field>
          <Field label="Policies" name="policies" optional error={e.policies} hint="One per line.">
            <textarea {...fieldProps("policies", e.policies)} className="field-input min-h-36" defaultValue={val("policies")} />
          </Field>
        </div>
      </Panel>

      <Panel title="Internal details – never shown on the website">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Resort code" name="resort_code" error={e.resort_code} hint="TR001, TR002 … Also the storage folder name, so avoid changing it later.">
            <input {...fieldProps("resort_code", e.resort_code)} className="field-input uppercase" defaultValue={val("resort_code", suggestedCode ?? "")} />
          </Field>
          <Field label="Internal property name" name="internal_name" error={e.internal_name} hint="The property's real or legal name, for your records.">
            <input {...fieldProps("internal_name", e.internal_name)} className="field-input" defaultValue={val("internal_name")} />
          </Field>
          <Field label="Contact person" name="contact_name" optional error={e.contact_name}>
            <input {...fieldProps("contact_name", e.contact_name)} className="field-input" defaultValue={val("contact_name")} />
          </Field>
          <Field label="Contact phone" name="contact_phone" optional error={e.contact_phone}>
            <input {...fieldProps("contact_phone", e.contact_phone)} className="field-input" type="tel" defaultValue={val("contact_phone")} />
          </Field>
          <Field label="Contact email" name="contact_email" optional error={e.contact_email}>
            <input {...fieldProps("contact_email", e.contact_email)} className="field-input" type="email" defaultValue={val("contact_email")} />
          </Field>
        </div>
      </Panel>

      <Panel title="Visibility">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Status" name="status" error={e.status} hint="Only published resorts appear on the website.">
            <select {...fieldProps("status", e.status)} className="field-input" defaultValue={val("status", "draft")}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published (visible)</option>
              <option value="archived">Archived (hidden)</option>
            </select>
          </Field>
          <Field label="Display order" name="sort_order" error={e.sort_order} hint="Lower numbers appear first.">
            <input {...fieldProps("sort_order", e.sort_order)} className="field-input" type="number" min={0} defaultValue={val("sort_order", "0")} />
          </Field>
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 self-end text-sm">
            <input type="checkbox" name="is_featured" defaultChecked={featured} className="h-4 w-4 accent-forest-800" />
            Feature on the homepage
          </label>
        </div>
      </Panel>

      <div className="flex items-center gap-4">
        <SubmitButton>{resort ? "Save changes" : "Create resort"}</SubmitButton>
        {!resort && <p className="text-sm text-charcoal-600">Next you can add rooms and photographs.</p>}
      </div>
    </form>
  );
}
