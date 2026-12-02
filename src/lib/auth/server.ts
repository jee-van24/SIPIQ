import { createNeonAuth } from "@neon/auth/next/server";

// Neon Auth (provisioned by the Vercel Neon integration). Accounts live in Neon; sessions are signed cookies.
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

/** The signed-in user, or null. Reads cookies, so call it inside <Suspense> or a server action. */
export async function currentUser() {
  const { data } = await auth.getSession();
  return data?.user ?? null;
}
