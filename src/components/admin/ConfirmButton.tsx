"use client";

import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/shared/Button";

/** Submit button that asks for confirmation before a destructive form action runs. */
export function ConfirmButton({
  children,
  message,
  className,
}: {
  children: React.ReactNode;
  message: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className ?? buttonClass("danger", "sm")}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

/** Plain submit button that shows a busy state while its form action runs. */
export function SubmitButton({
  children,
  className,
  pendingLabel = "Saving…",
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className ?? buttonClass("primary", "md")}>
      {pending ? pendingLabel : children}
    </button>
  );
}
