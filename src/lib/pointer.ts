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

/** Native cursor for 3D objects, which have no DOM element of their own: "grab" to drag, "pointer" to click. */
export const setCursor = (kind: "grab" | "pointer" | null) => {
  document.body.style.cursor = kind ?? "";
};

// A 3D object never hears "pointer out" when the page scrolls it away, so drop its cursor on scroll.
if (typeof window !== "undefined") window.addEventListener("scroll", () => setCursor(null), { passive: true });

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
