"use client";
import { useEffect, useRef, useState } from "react";
import { classifyChange, settledLevel } from "@/lib/hydration";
import { INSULATION, drinkTemp, type SpecControls } from "@/lib/specs";

// Controls under each spec. They drive that spec's 3D model in the pinned scene beside them.
const pill = "rounded-full border border-border px-5 py-2.5 font-medium transition-colors hover:bg-fg/5 disabled:opacity-40";
const on = "border-fg bg-fg text-bg hover:bg-fg";
const FULL = 750;
const GOAL_ML = 2500;

type Props<K extends keyof SpecControls> = { value: SpecControls[K]; set: (v: SpecControls[K]) => void; active: boolean };

export function InsulationDemo({ value, set, active }: Props<"insulation">) {
  const { mode, hours } = value;
  const m = INSULATION[mode];
  // "auto" plays through the day whenever this spec is on screen, until the visitor takes over.
  const [playing, setPlaying] = useState<boolean | "auto">("auto");
  const done = hours >= m.hours;
  const running = (playing === "auto" ? active : playing && active) && !done;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => set({ mode, hours: Math.min(m.hours, hours + m.hours / 60) }), 100);
    return () => clearTimeout(id);
  }, [running, hours, mode, m.hours, set]);

  const t = (b: "sipiq" | "single") => Math.round(drinkTemp(mode, b, hours));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["cold", "hot"] as const).map((k) => (
          <button
            key={k}
            aria-pressed={mode === k}
            onClick={() => {
              set({ mode: k, hours: 0 });
              setPlaying(true);
            }}
            className={`${pill} ${mode === k ? on : ""}`}
          >
            {k === "cold" ? "Ice water" : "Hot coffee"}
          </button>
        ))}
        <button
          onClick={() => {
            if (done) set({ mode, hours: 0 });
            setPlaying(done || !running);
          }}
          className={pill}
        >
          {running ? "Pause" : done ? "Replay" : "Play"}
        </button>
      </div>
      <label className="block">
        <span className="text-muted">
          {hours.toFixed(1)} h in a {m.room} °C room
        </span>
        <input
          type="range"
          min={0}
          max={m.hours}
          step={0.1}
          value={hours}
          onChange={(e) => {
            setPlaying(false);
            set({ mode, hours: Number(e.target.value) });
          }}
          className="mt-2 w-full accent-[var(--color-accent)]"
        />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-accent">SIPIQ · left</p>
          <p className="font-display text-5xl font-bold tabular-nums">{t("sipiq")} °C</p>
        </div>
        <div>
          <p className="text-muted">Single-wall steel · right</p>
          <p className="font-display text-5xl font-bold text-muted tabular-nums">{t("single")} °C</p>
        </div>
      </div>
      <p className="text-xs text-muted">Modeled with Newton&apos;s law of cooling and set to our pass mark. An illustration, not lab data.</p>
    </div>
  );
}

export function MaterialDemo({ value, set }: Props<"material">) {
  return (
    <div className="flex flex-wrap gap-2">
      {[
        ["Powder coat", 0],
        ["Bare steel", 1],
      ].map(([label, f]) => (
        <button key={label} aria-pressed={value.finish === f} onClick={() => set({ finish: f as number })} className={`${pill} ${value.finish === f ? on : ""}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

type Entry = { id: number; text: string; counted: boolean };

/** Plays fake sensor readings, 10 a second, through the same sip/refill rules the lid uses (lib/hydration). */
export function SensorDemo({ value, set }: Props<"sensor">) {
  const [raw, setRaw] = useState(500);
  const [moving, setMoving] = useState(false);
  const [total, setTotal] = useState(0);
  const [log, setLog] = useState<Entry[]>([]);
  const readings = useRef<number[]>([500, 500, 500, 500, 500]);
  const committed = useRef(500); // read inside the timer
  const [settled, setSettled] = useState(500); // same value, for rendering
  const counted = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const play = (stream: number[], target: number, walk = value.walk) => {
    const ml = Math.max(0, Math.min(FULL, Math.round(target))); // averaged noise can land just past full
    set({ ml, walk, pct: counted.current / GOAL_ML });
    clearInterval(timer.current);
    let i = 0;
    timer.current = setInterval(() => {
      if (i >= stream.length) return clearInterval(timer.current);
      const r = stream[i++];
      readings.current = [...readings.current.slice(-9), r];
      setRaw(r);
      const level = settledLevel(readings.current);
      setMoving(level === null);
      if (level === null) return;
      const change = classifyChange(committed.current, level);
      if (!change) return;
      committed.current = level;
      setSettled(level);
      const sip = change.kind === "sip";
      if (sip) {
        counted.current += change.ml;
        setTotal(counted.current);
        set({ ml, walk, pct: counted.current / GOAL_ML });
      }
      setLog((l) => [{ id: Date.now(), text: `${sip ? "Sip" : "Refill"} · ${Math.round(change.ml)} ml`, counted: sip }, ...l].slice(0, 3));
    }, 100);
  };
  const jitter = (v: number, n: number) => Math.round(v + (Math.random() * 2 - 1) * n);
  const moveTo = (to: number) => {
    const from = committed.current;
    play([...Array.from({ length: 5 }, (_, i) => jitter(from + ((to - from) * (i + 1)) / 5, 25)), ...Array.from({ length: 6 }, () => jitter(to, 3))], to);
  };
  const walk = () => {
    const at = committed.current;
    play([...Array.from({ length: 16 }, () => jitter(at, 90)), ...Array.from({ length: 6 }, () => jitter(at, 3))], at, value.walk + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={pill} disabled={moving || settled < 100} onClick={() => moveTo(committed.current - 40 - Math.round(Math.random() * 50))}>
          Take a sip
        </button>
        <button className={pill} disabled={moving || settled > FULL - 20} onClick={() => moveTo(FULL)}>
          Refill
        </button>
        <button className={pill} disabled={moving} onClick={walk}>
          Bumpy walk
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-muted">Sensor reads</p>
          <p className="font-display text-5xl font-bold tabular-nums">{value.ml === null ? "–" : `${Math.min(FULL, Math.round(raw / 10) * 10)} ml`}</p>
        </div>
        <div>
          <p className="text-muted">Counted today</p>
          <p className="font-display text-5xl font-bold text-accent tabular-nums">{Math.round(total)} ml</p>
        </div>
      </div>
      <ul className="min-h-20 space-y-1" aria-live="polite">
        {moving && <li className="text-muted">Water is moving. Waiting for it to settle…</li>}
        {!moving &&
          log.map((e) => (
            <li key={e.id} className="motion-safe:animate-fade-in">
              {e.text} <span className={e.counted ? "text-accent" : "text-muted"}>{e.counted ? "counted" : "not counted"}</span>
            </li>
          ))}
        {!moving && !log.length && <li className="text-muted">Try a sip, a refill, then a bumpy walk.</li>}
      </ul>
    </div>
  );
}

export function DisplayDemo({ value, set }: Props<"display">) {
  const state = value ?? { awake: false, goal: 2.5 };
  const sleep = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(sleep.current), []);
  const wake = (goal = state.goal) => {
    set({ awake: true, goal });
    clearTimeout(sleep.current);
    sleep.current = setTimeout(() => set({ awake: false, goal }), 4000);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button className={pill} onClick={() => wake()}>
          Tap the screen
        </button>
        <button className={pill} onClick={() => wake(Math.max(1, state.goal - 0.25))} aria-label="Lower daily goal">
          −
        </button>
        <span className="w-28 text-center tabular-nums">Goal {state.goal.toFixed(2)} L</span>
        <button className={pill} onClick={() => wake(Math.min(4, state.goal + 0.25))} aria-label="Raise daily goal">
          +
        </button>
      </div>
      <p className="text-muted" aria-live="polite">
        {value === null ? "Tap the screen to take over the lid." : state.awake ? "Awake. It sleeps again 4 seconds after your last tap." : "Asleep: the screen is dark and drawing almost nothing."}
      </p>
    </div>
  );
}
