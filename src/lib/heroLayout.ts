// Where the hero text actually landed, measured from the DOM by HeroHeadline and read every frame by the 3D hero.
// All values are fractions of the hero's width/height (0 = left/top edge, 1 = right/bottom edge).
export const heroLayout = {
  gapX: 0.5, // centre of the gap between "Every sip" and "accounted for." — the main bottle stands here
  gapW: 0.17, // width of that gap
  textTop: 0.15, // top of the headline: the main bottle may rise this high (it stands in the gap)
  safeTop: 0.3, // background bottles stay below the headline...
  safeBottom: 0.7, // ...and above the copy and colour picker
  stacked: false, // narrow screens: headline on two lines, no gap
};
