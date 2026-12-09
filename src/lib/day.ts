// "A day with SIPIQ": one moment per target audience. Screen values are what the lid would show at that moment.
export const DAY = [
  {
    time: "06:30",
    audience: "For runners and early risers",
    title: "The morning run",
    body: "Ice-cold water for the whole loop. Every sip on the move is logged, no tapping, no app open.",
    prop: "stopwatch",
    screen: { amount: "750 ml", tempC: 4, pct: 0.08 },
  },
  {
    time: "09:00",
    audience: "For desk days and back-to-back calls",
    title: "The first meeting",
    body: "Fill it with coffee and it's still hot when your 11 o'clock runs over. Your water goal keeps counting in the background.",
    prop: "laptop",
    screen: { amount: "480 ml", tempC: 62, pct: 0.35 },
  },
  {
    time: "18:30",
    audience: "For the gym floor",
    title: "The evening session",
    body: "Refill on the way in. SIPIQ knows a refill from a sip, so your count stays honest through every set.",
    prop: "dumbbell",
    screen: { amount: "750 ml", tempC: 5, pct: 0.62 },
  },
  {
    time: "22:00",
    audience: "For a healthier routine",
    title: "The wind-down",
    body: "2.8 of 3 litres. The lid nudges you toward one last glass, and tomorrow starts fresh.",
    prop: "ring",
    screen: { amount: "210 ml", tempC: 9, pct: 0.93 },
  },
] as const;
