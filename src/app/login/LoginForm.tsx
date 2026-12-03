"use client";
import { useActionState, useState } from "react";
import { logIn } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, pending] = useActionState(logIn, null);
  const signup = mode === "signup";
  return (
    <form action={action} className="card space-y-4 p-6 md:p-8">
      {/* Sliding pill toggle between the two modes. */}
      <div role="tablist" aria-label="Account" className="relative grid grid-cols-2 rounded-full bg-fg/5 p-1 text-sm font-medium">
        <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-bg shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${signup ? "translate-x-full" : ""}`} />
        {(["login", "signup"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`relative rounded-full py-2 transition-colors ${mode === m ? "text-fg" : "text-muted"}`}>
            {m === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="next" value={next} />
      <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${signup ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <label className="block text-sm font-medium">
            Name
            <input name="name" required={signup} disabled={!signup} autoComplete="name" className="field" />
          </label>
        </div>
      </div>
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} className="field" />
      </label>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state?.error}
      </p>
      <button disabled={pending} className="btn w-full">
        {pending ? "One moment…" : signup ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
