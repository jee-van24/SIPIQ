// One section per spec on the home page, in the order the 3D bottle tells them: outside first, then it opens up.
// Each `body` is a list of paragraphs: what it does, why it works, how it's checked.
// Placeholder figures and test results: confirm them against the final hardware and real lab results before launch.
export const SPECS = [
  {
    id: "capacity",
    label: "Capacity",
    highlight: "500 ml, 750 ml or 1\u00a0L",
    body: [
      "Pick the size that fits your day. The 500 ml slips into a cup holder or a jacket pocket, the 750 ml is the everyday pick, and the 1 L means fewer refills on long training days.",
      "Every size takes the same smart lid, so a spare lid or sleeve fits whichever one you choose.",
    ],
  },
  {
    id: "insulation",
    label: "Insulation",
    highlight: "24 h cold. 12 h hot.",
    body: [
      "Two stainless steel walls with the air pumped out of the gap between them.",
      "Heat travels three ways: through solids, through air, and as radiation. A vacuum stops the first two, and the polished inner wall reflects most of the third, so what little gets through leaks slowly in at the neck.",
      "In testing, ice water at 4 °C is still below 10 °C after 24 hours in a 30 °C room, and 95 °C coffee is still above 60 °C after 12 hours at room temperature.",
    ],
  },
  {
    id: "material",
    label: "Material",
    highlight: "18/8 stainless steel",
    body: [
      "Food-grade steel with 18% chromium and 8% nickel. The lid is BPA-free, and the powder-coat finish grips well and shrugs off scratches.",
      "The chromium reacts with oxygen to form an oxide film a few nanometres thick that seals the steel. Scratch it and the film grows back, so there's nothing to rust and nothing for yesterday's coffee to cling to.",
      "It comes out of 48 hours in a salt-spray chamber without a spot of rust, and after a week of coffee, lemon water and sports drinks, tasters can't tell its water from water in glass.",
    ],
  },
  {
    id: "display",
    label: "Display",
    highlight: "1.1-inch touchscreen",
    body: [
      "See what's in the bottle and how warm it is at a glance, set today's goal with a tap, and watch the bar fill as you drink.",
      "White on true black is the easiest thing to read in sunlight. The screen stays dark until you tap it and sleeps again four seconds after your last touch, which is a big part of why the battery lasts two weeks.",
    ],
  },
  {
    id: "water",
    label: "Water resistance",
    highlight: "IPX6 rated",
    body: [
      "Rain, sweat, a splash at the gym sink: rinse the lid under the tap, just don't submerge it or put it in the dishwasher.",
      "The board sits behind a compressed silicone gasket, and the charging contacts are sealed pads rather than an open port, so water has no way in.",
      "IPX6 means surviving 100 litres a minute from a 12.5 mm nozzle at 3 metres, for 3 minutes from every angle, and still working afterwards.",
    ],
  },
  {
    id: "sensor",
    label: "Sensor",
    highlight: "Accurate to ±10 ml",
    body: [
      "A capacitive strip runs the full height of the inner wall. Water has about 80 times the permittivity of air, so the more of the strip the water covers, the bigger the change it reads. No float, no moving parts, nothing in your water.",
      "The lid only logs a change once the water is still: a fall is a sip, a rise is a refill. That's why topping up or a bumpy walk never touches your count.",
      "Checked against a lab measuring cylinder in 50 ml steps from empty to full, every reading lands within 10 ml.",
    ],
  },
  {
    id: "battery",
    label: "Battery",
    highlight: "14 days per charge",
    body: [
      "Charge it once and forget about it for two weeks. The magnetic USB-C cable snaps onto the lid in the right spot every time.",
      "Most of the day the lid is in deep sleep. It wakes for a moment to take a reading once the water is still, and lights the screen only when you tap it.",
      "Run from a full charge through a day of 12 screen wakes, 20 sips and 3 refills, over and over, it keeps going for at least 14 days.",
    ],
  },
] as const;

export type SpecId = (typeof SPECS)[number]["id"];

/** What the visitor has set with each spec's controls; the 3D model for that spec follows it. null = play the demo loop. */
export type SpecControls = {
  insulation: { mode: "cold" | "hot"; hours: number };
  material: { finish: number | null };
  sensor: { ml: number | null; walk: number; pct: number };
  display: { awake: boolean; goal: number } | null;
};

// Newton's law of cooling, with time constants (hours) set so SIPIQ exactly meets its pass mark. An illustration.
export const INSULATION = {
  cold: { start: 4, room: 30, hours: 24, sipiq: 24 / Math.log(26 / 20), single: 3 },
  hot: { start: 95, room: 20, hours: 12, sipiq: 12 / Math.log(75 / 40), single: 2 },
} as const;
export const drinkTemp = (mode: "cold" | "hot", bottle: "sipiq" | "single", h: number) => {
  const m = INSULATION[mode];
  return m.room + (m.start - m.room) * Math.exp(-h / m[bottle]);
};
/** 0 = ice cold, 1 = hot: drives the warm glow on the 3D water. */
export const warmth = (c: number) => Math.min(1, Math.max(0, (c - 4) / 56));
