// Launch offer shown in the countdown banner and applied at checkout. A real deadline: the timer never resets.
export const OFFER = { percent: 15, endsAt: "2026-12-31T23:59:59+05:30", label: "Launch offer" } as const;

export const offerEndsAt = () => new Date(OFFER.endsAt).getTime();
export const offerActive = (now = Date.now()) => now < offerEndsAt();
/** Rupees off a subtotal (whole rupees, rounded down so the customer never pays a fraction). */
export const discountFor = (subtotal: number, now = Date.now()) => (offerActive(now) ? Math.floor((subtotal * OFFER.percent) / 100) : 0);
/** "3d 04h 12m 09s" until the offer ends. */
export function timeLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(s / 86400)}d ${p(Math.floor(s / 3600) % 24)}h ${p(Math.floor(s / 60) % 60)}m ${p(s % 60)}s`;
}
