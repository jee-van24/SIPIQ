"use client";
import dynamic from "next/dynamic";

// three.js only runs in the browser; keep it out of the server render and the initial bundle.
export const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });
export const TeardownScene = dynamic(() => import("./TeardownScene"), { ssr: false });
export const DayScene = dynamic(() => import("./DayScene"), { ssr: false });
export const SpecsScene = dynamic(() => import("./SpecsScene"), { ssr: false });
export const ProductScene = dynamic(() => import("./ProductScene"), { ssr: false });
export const SizesScene = dynamic(() => import("./SizesScene"), {
  ssr: false,
  loading: () => <div className="h-[420px]" />,
});
