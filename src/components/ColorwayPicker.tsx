"use client";
import { colorways, setColorway, useColorway } from "@/lib/colorway";

export function ColorwayPicker() {
  const current = useColorway();
  return (
    <fieldset>
      <legend className="mb-3 text-sm text-muted">
        Colour: <span className="font-medium text-fg">{current.name}</span>
      </legend>
      <div className="flex gap-3">
        {colorways.map((c) => (
          <button
            key={c.id}
            onClick={() => setColorway(c.id)}
            aria-label={c.name}
            aria-pressed={c.id === current.id}
            data-cursor={c.name}
            className={`size-10 rounded-full border-2 transition-transform hover:scale-110 ${c.id === current.id ? "border-fg" : "border-transparent"}`}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </fieldset>
  );
}
