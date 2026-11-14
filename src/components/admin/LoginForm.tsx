"use client";

import { useActionState } from "react";
import { signIn, type AdminFormState } from "@/app/admin/actions";
import { buttonClass } from "@/components/shared/Button";
import { SubmitButton } from "./ConfirmButton";

const initial: AdminFormState = { ok: false };

export function LoginForm() {
  const [state, action] = useActionState(signIn, initial);
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className="field-label">Email</span>
        <input name="email" type="email" autoComplete="username" required defaultValue={state.values?.email ?? ""} className="field-input" />
      </label>
      <label className="block">
        <span className="field-label">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="field-input" />
      </label>
      {state.message && (
        <p role="alert" className="border-l-2 border-danger pl-3 text-sm text-danger">{state.message}</p>
      )}
      <SubmitButton className={buttonClass("primary", "md", "w-full")} pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
