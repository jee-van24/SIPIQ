// One section per spec on the home page. Placeholder figures: confirm against the final hardware before launch.
export const SPECS = [
  {
    id: "capacity",
    label: "Capacity",
    highlight: "500 ml, 750 ml or 1 L",
    body: "Pick the size that fits your day. The 500 ml slips into a cup holder or a jacket pocket, the 750 ml is the everyday pick, and the 1 L means fewer refills on long training days.",
  },
  {
    id: "insulation",
    label: "Insulation",
    highlight: "24 h cold. 12 h hot.",
    body: "Two stainless steel walls with a vacuum between them. Heat can't travel through a vacuum, so the weather outside barely reaches your drink: ice stays ice through a summer commute, and coffee stays hot past lunch.",
  },
  {
    id: "material",
    label: "Material",
    highlight: "18/8 stainless steel",
    body: "Food-grade steel with 18% chromium and 8% nickel. It doesn't rust, doesn't hold on to smells or flavours, and doesn't leach anything into your water. The lid is BPA-free, and the powder-coat finish grips well and shrugs off scratches.",
  },
  {
    id: "sensor",
    label: "Sensor",
    highlight: "Accurate to ±10 ml",
    body: "A capacitive strip runs the full height of the inner wall and reads the water level through the steel. Every drop is logged as a sip and every rise as a refill, so your daily total stays honest without you tapping anything.",
  },
  {
    id: "display",
    label: "Display",
    highlight: "1.1-inch touchscreen",
    body: "Bright enough to read outdoors, small enough to stay out of the way. See what's in the bottle and how warm it is at a glance, set today's goal with a tap, and watch the bar fill as you drink.",
  },
  {
    id: "battery",
    label: "Battery",
    highlight: "14 days per charge",
    body: "Charge it once and forget about it for two weeks. The magnetic USB-C cable snaps onto the lid in the right spot every time, so topping up takes no thought at all.",
  },
  {
    id: "water",
    label: "Water resistance",
    highlight: "IPX6 rated",
    body: "Rain, sweat, a splash at the gym sink: the electronics in the lid are sealed against strong jets of water. Rinse the lid under the tap, just don't submerge it or put it in the dishwasher.",
  },
] as const;

export type SpecId = (typeof SPECS)[number]["id"];
