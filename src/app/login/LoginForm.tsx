"use client";
import { useActionState, useState } from "react";
import { logIn } from "./actions";

const input = "mt-1 w-full rounded-md border border-border bg-bg px-3 py-2";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, pending] = useActionState(logIn, null);
  const signup = mode === "signup";
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="next" value={next} />
      {signup && (
        <label className="block text-sm">
          Name
          <input name="name" required autoComplete="name" className={input} />
        </label>
      )}
      <label className="block text-sm">
        Email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        Password
        <input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} className={input} />
      </label>
      <p aria-live="polite" className="min-h-5 text-sm text-red-600">
        {state?.error}
      </p>
      <button disabled={pending} className="w-full rounded-full bg-accent px-6 py-3 font-medium text-accent-fg disabled:opacity-50">
        {pending ? "One moment…" : signup ? "Create account" : "Log in"}
      </button>
      <p className="text-center text-sm text-muted">
        {signup ? "Already have an account? " : "New to SIPIQ? "}
        <button type="button" onClick={() => setMode(signup ? "login" : "signup")} className="font-medium text-accent underline">
          {signup ? "Log in" : "Create an account"}
        </button>
      </p>
    </form>
  );
}
