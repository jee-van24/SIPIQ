// Launch offer shown in the countdown banner and applied at checkout. A real deadline: the timer never resets.
export const OFFER = { percent: 15, endsAt: "2026-12-31T23:59:59+05:30", label: "Launch offer" } as const;

export const offerEndsAt = () => new Date(OFFER.endsAt).getTime();
export const offerActive = (now = Date.now()) => now < offerEndsAt();
// Discount codes customers can enter at checkout, as extra percent off on top of any running offer.
// shortcut: codes are edited here and need a deploy; move them to a database table if they change often.
export const CODES: Record<string, number> = { WELCOME5: 5 };
/** The code in its canonical form, or "" if it isn't one of ours. */
export const normalizeCode = (code?: string | null) => {
  const c = (code ?? "").trim().toUpperCase();
  return Object.hasOwn(CODES, c) ? c : "";
};

/** Each discount that applies, in whole rupees (rounded down so the customer never pays a fraction). */
export function discountLines(subtotal: number, code?: string | null, now = Date.now()) {
  const lines: { label: string; amount: number }[] = [];
  if (offerActive(now)) lines.push({ label: `${OFFER.label} (${OFFER.percent}% off)`, amount: Math.floor((subtotal * OFFER.percent) / 100) });
  const c = normalizeCode(code);
  if (c) lines.push({ label: `Code ${c} (${CODES[c]}% off)`, amount: Math.floor((subtotal * CODES[c]) / 100) });
  return lines;
}
/** Total rupees off a subtotal. */
export const discountFor = (subtotal: number, now = Date.now(), code?: string | null) => discountLines(subtotal, code, now).reduce((sum, l) => sum + l.amount, 0);
/** "3d 04h 12m 09s" until the offer ends. */
export function timeLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(s / 86400)}d ${p(Math.floor(s / 3600) % 24)}h ${p(Math.floor(s / 60) % 60)}m ${p(s % 60)}s`;
}
