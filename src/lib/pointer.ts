// Viewport-wide cursor position in -1..1 (y up), read by every 3D scene so bottles follow the cursor anywhere on the page.
export const pointer = { x: 0, y: 0 };

if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}

/** Label shown inside the cursor ring; 3D objects call this on hover since they have no DOM element. */
export const setCursorLabel = (label: string | null) =>
  window.dispatchEvent(new CustomEvent("cursor-label", { detail: label }));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
