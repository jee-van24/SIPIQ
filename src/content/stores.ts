/** Offline stores shown on the landing page. Add a Google Maps link as `maps` once a store has a fixed address. */
export type Store = { city: string; area: string; hours: string; maps?: string };

// shortcut: areas and hours are placeholders, replace with the real shop addresses before launch.
export const stores: Store[] = [
  { city: "Bengaluru", area: "Indiranagar, 100 Feet Road", hours: "11 am – 9 pm, every day" },
  { city: "Mumbai", area: "Bandra West, Linking Road", hours: "11 am – 9 pm, every day" },
  { city: "Delhi", area: "Khan Market", hours: "11 am – 9 pm, every day" },
];
