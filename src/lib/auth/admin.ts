import "server-only";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "./server";

// Admins are the signed-in users whose email is in ADMIN_EMAILS (comma-separated), or OWNER_EMAIL.
// Sign-up doesn't verify emails, so the owner's account must already exist before its address is listed here.
const admins = () =>
  (process.env.ADMIN_EMAILS ?? process.env.OWNER_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const isAdmin = (user: { email?: string | null } | null) => !!user?.email && admins().includes(user.email.toLowerCase());

/** Call at the top of every admin page and server action. Non-admins get a 404, so the panel stays hidden. */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin(user)) notFound();
  return user;
}
