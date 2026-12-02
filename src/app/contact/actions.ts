"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { addMessage, addSubscriber } from "@/lib/db";
import { alertOwner, SITE_URL } from "@/lib/notify";

export type FormState = { error?: string; ok?: boolean };

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;
const ipHash = async () => {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(`${ip}:${process.env.NEON_AUTH_COOKIE_SECRET ?? ""}`).digest("hex").slice(0, 32);
};

export async function sendMessage(_prev: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true }; // honeypot: only bots fill the hidden field
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const name = field("name"), email = field("email"), body = field("body");
  if (!name || name.length > 100) return { error: "Please enter your name." };
  if (!isEmail(email)) return { error: "Please enter a valid email so we can reply." };
  if (body.length < 5 || body.length > 3000) return { error: "Please write a message (up to 3000 characters)." };
  if (!(await addMessage(name, email, body, await ipHash()))) return { error: "You've sent a few messages already. Please try again in an hour." };
  after(() => alertOwner(`✉️ Message from ${name}`, `${email}\n\n${body}\n\n${SITE_URL}/admin/messages`));
  return { ok: true };
}

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true };
  const email = String(form.get("email") ?? "").trim();
  if (!isEmail(email)) return { error: "Please enter a valid email." };
  await addSubscriber(email);
  return { ok: true };
}
