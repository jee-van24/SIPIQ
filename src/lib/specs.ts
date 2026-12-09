// One section per spec on the home page, in the order the 3D bottle tells them: outside first, then it opens up.
// Each `body` is a list of paragraphs: what it does and why it works. Specs only, no test results.
// Placeholder figures: confirm them against the final hardware before launch.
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
    ],
  },
  {
    id: "material",
    label: "Material",
    highlight: "18/8 stainless steel",
    body: [
      "Food-grade steel with 18% chromium and 8% nickel. The lid is BPA-free, and the powder-coat finish grips well and shrugs off scratches.",
      "The chromium reacts with oxygen to form an oxide film a few nanometres thick that seals the steel. Scratch it and the film grows back, so there's nothing to rust and nothing for yesterday's coffee to cling to.",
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
    ],
  },
  {
    id: "sensor",
    label: "Sensor",
    highlight: "Accurate to ±10 ml",
    body: [
      "A capacitive strip runs the full height of the inner wall. Water changes the strip's reading about 80 times more than air does, so the more of the strip the water covers, the bigger the change. No float, no moving parts, nothing in your water.",
      "The lid only logs a change once the water is still: a fall is a sip, a rise is a refill. That's why topping up or a bumpy walk never touches your count.",
    ],
  },
  {
    id: "battery",
    label: "Battery",
    highlight: "14 days per charge",
    body: [
      "Charge it once and forget about it for two weeks. The magnetic USB-C cable snaps onto the lid in the right spot every time.",
      "Most of the day the lid is in deep sleep. It wakes for a moment to take a reading once the water is still, and lights the screen only when you tap it.",
    ],
  },
] as const;

export type SpecId = (typeof SPECS)[number]["id"];
