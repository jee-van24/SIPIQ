import { useSyncExternalStore } from "react";
import { COLORWAY_KEY, colorways, type Colorway } from "./colorways";

export { colorways, type Colorway };

const listeners = new Set<() => void>();
const find = (id: string | undefined) => colorways.find((c) => c.id === id) ?? colorways[0];

export function setColorway(id: string) {
  const next = colorways.find((c) => c.id === id);
  if (!next) return;
  document.documentElement.dataset.colorway = next.id;
  localStorage.setItem(COLORWAY_KEY, next.id);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useColorway = (): Colorway =>
  useSyncExternalStore(
    subscribe,
    () => find(document.documentElement.dataset.colorway),
    () => colorways[0],
  );
