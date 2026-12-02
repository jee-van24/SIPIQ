"use client";
import { useActionState, type ReactNode } from "react";
import type { AdminState } from "./actions";

/** A form for one admin action that shows its result inline. `confirm` asks first (for cancelling). */
export function AdminForm({
  action,
  submit,
  confirm,
  danger,
  className = "flex flex-wrap items-end gap-2",
  children,
}: {
  action: (prev: AdminState, form: FormData) => Promise<AdminState>;
  submit: string;
  confirm?: string;
  danger?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} onSubmit={(e) => confirm && !window.confirm(confirm) && e.preventDefault()} className={className}>
      {children}
      <button disabled={pending} className={`rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50 ${danger ? "border border-red-600 text-red-600" : "bg-accent text-accent-fg"}`}>
        {pending ? "…" : submit}
      </button>
      <span aria-live="polite" className={`text-sm ${state.error ? "text-red-600" : "text-accent"}`}>
        {state.error ?? state.ok}
      </span>
    </form>
  );
}
