"use client";
import { useState } from "react";
import { BottleSvg } from "./BottleSvg";
import {
  GOAL_PRESETS_ML,
  consumedFromReadings,
  formatLitres,
  progress,
  refillsFromReadings,
} from "@/lib/hydration";

const CAPACITY = 750;
const SIP = 250;

export function HydrationDemo() {
  const [goal, setGoal] = useState(3000);
  const [readings, setReadings] = useState([CAPACITY]); // simulated sensor readings, ml in bottle
  const [mode, setMode] = useState<"cold" | "hot">("cold");
  const [customText, setCustomText] = useState("");

  const level = readings[readings.length - 1];
  const consumed = consumedFromReadings(readings);
  const pct = progress(consumed, goal);
  const reached = pct >= 1;
  const btn = "rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-40";

  return (
    <div className="grid items-center gap-10 rounded-card bg-surface p-6 md:grid-cols-[200px_1fr] md:p-10">
      <BottleSvg level={level / CAPACITY} screen={`${Math.round(pct * 100)}%`} className="mx-auto h-72" />

      <div className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-sm text-muted">Daily goal</legend>
          <div className="flex flex-wrap items-center gap-2">
            {GOAL_PRESETS_ML.map((ml) => (
              <button
                key={ml}
                onClick={() => {
                  setGoal(ml);
                  setCustomText("");
                }}
                aria-pressed={goal === ml}
                className={`${btn} border border-border ${goal === ml ? "bg-accent text-accent-fg" : "bg-bg"}`}
              >
                {formatLitres(ml)}
              </button>
            ))}
            <label className="flex items-center gap-2 text-sm">
              Custom
              <input
                type="number"
                min={0.5}
                max={8}
                step={0.1}
                placeholder="3.5"
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  const litres = Number(e.target.value);
                  if (litres >= 0.5 && litres <= 8) setGoal(Math.round(litres * 1000));
                }}
                className="w-20 rounded-md border border-border bg-bg px-2 py-1"
              />
              L
            </label>
          </div>
        </fieldset>

        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span>
              <strong>{formatLitres(consumed)}</strong> of {formatLitres(goal)}
            </span>
            <span className="text-muted">
              {reached ? "Done for today" : `${formatLitres(goal - consumed)} to go`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Daily hydration progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct * 100)}
            className="h-3 overflow-hidden rounded-full bg-border"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${reached ? "bg-success" : "bg-water"}`}
              style={{ width: `${pct * 100}%` }}
            />
          </div>
          <p aria-live="polite" className="mt-2 min-h-6 text-sm font-medium text-success">
            {reached && "Goal reached! 🎉"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setReadings((r) => [...r, Math.max(0, level - SIP)])}
            disabled={level === 0}
            className={`${btn} bg-accent text-accent-fg`}
          >
            Take a sip ({SIP} ml)
          </button>
          <button
            onClick={() => setReadings((r) => [...r, CAPACITY])}
            disabled={level === CAPACITY}
            className={`${btn} border border-border bg-bg`}
          >
            Refill
          </button>
          <button onClick={() => setReadings([CAPACITY])} className={`${btn} text-muted underline`}>
            Reset day
          </button>
        </div>

        <dl className="grid grid-cols-3 gap-4 border-t border-border pt-4 text-sm">
          <div>
            <dt className="text-muted">In bottle</dt>
            <dd className="font-semibold">{level} ml</dd>
          </div>
          <div>
            <dt className="text-muted">Refills</dt>
            <dd className="font-semibold">{refillsFromReadings(readings)}</dd>
          </div>
          <div>
            <dt className="text-muted">Holding</dt>
            <dd>
              <button
                onClick={() => setMode((m) => (m === "cold" ? "hot" : "cold"))}
                className={`font-semibold ${mode === "cold" ? "text-cold" : "text-hot"}`}
                aria-label={`Drink temperature: ${mode}. Switch`}
              >
                {mode === "cold" ? "❄ 4 °C · 24 h" : "♨ 65 °C · 12 h"}
              </button>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
