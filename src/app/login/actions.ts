"use server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

export type AuthState = { error?: string } | null;

// Only same-site paths, so the login page can't be used to bounce people to another website.
const safeNext = (v: FormDataEntryValue | null) => (typeof v === "string" && /^\/(?!\/)[\w\-/?=&]*$/.test(v) ? v : "/");

export async function logIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const mode = form.get("mode");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim();
  if (!email || !password) return { error: "Enter your email and password." };

  const { error } =
    mode === "signup"
      ? name
        ? await auth.signUp.email({ email, password, name })
        : { error: { message: "Enter your name." } }
      : await auth.signIn.email({ email, password });
  if (error) return { error: error.message || "That didn't work. Please try again." };
  redirect(safeNext(form.get("next")));
}

export async function logOut() {
  await auth.signOut();
  redirect("/");
}
