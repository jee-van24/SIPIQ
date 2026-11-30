export type TempUnit = "C" | "F";

export const formatTemp = (c: number, unit: TempUnit = "C") =>
  unit === "F" ? `${Math.round((c * 9) / 5 + 32)}°F` : `${Math.round(c)}°C`;
