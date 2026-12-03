/**
 * Light rippling through water, behind the whole landing page. Two layers of the same pattern drift
 * against each other; the pattern is a mask over the colorway's water colour, so it re-themes with it.
 * No JS: the SVG noise is rasterised once and only CSS transforms animate (see .caustics in globals.css).
 */
export function Caustics() {
  return (
    <div aria-hidden className="caustics pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="caustics-layer" />
      <div className="caustics-layer caustics-layer-b" />
    </div>
  );
}
