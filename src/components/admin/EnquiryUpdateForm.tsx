"use client";

import { useActionState } from "react";
import { updateEnquiry, type AdminFormState } from "@/app/admin/actions";
import { ENQUIRY_STATUS_LABELS } from "@/lib/format";
import type { EnquiryStatus } from "@/types/database";
import { SubmitButton } from "./ConfirmButton";

const initial: AdminFormState = { ok: false };

export function EnquiryUpdateForm({
  id,
  status,
  adminNotes,
  statuses,
}: {
  id: string;
  status: EnquiryStatus;
  adminNotes: string;
  statuses: EnquiryStatus[];
}) {
  const [state, action] = useActionState(updateEnquiry, initial);
  return (
    <form action={action} key={`${status}-${adminNotes}`} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <label className="block">
        <span className="field-label">Status</span>
        <select name="status" defaultValue={status} className="field-input">
          {statuses.map((s) => (
            <option key={s} value={s}>{ENQUIRY_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Note for the history (optional)</span>
        <input name="note" className="field-input" maxLength={1000} placeholder="e.g. Called the property, 2 cottages available" />
      </label>
      <label className="block">
        <span className="field-label">Internal notes</span>
        <textarea name="admin_notes" defaultValue={adminNotes} className="field-input min-h-28" maxLength={4000} />
      </label>
      {state.message && (
        <p role="status" className={`text-sm ${state.ok ? "text-forest-700" : "text-danger"}`}>{state.message}</p>
      )}
      <SubmitButton>Update enquiry</SubmitButton>
    </form>
  );
}
