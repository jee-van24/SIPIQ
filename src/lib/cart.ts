"use client";
import { useSyncExternalStore } from "react";

export type CartLine = {
  key: string; // slug|color|size
  slug: string;
  name: string;
  color: string;
  size?: string;
  unitPrice: number;
  qty: number;
};

const KEY = "hydra-cart";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: CartLine[] = EMPTY;

// useSyncExternalStore needs a stable reference, so re-parse only when the raw string changes.
function read(): CartLine[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : EMPTY;
      cached = Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // sync across tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const cart = {
  add(line: Omit<CartLine, "key" | "qty">, qty = 1) {
    const key = [line.slug, line.color, line.size ?? ""].join("|");
    const lines = read();
    const existing = lines.find((l) => l.key === key);
    write(
      existing
        ? lines.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { ...line, key, qty }],
    );
  },
  setQty(key: string, qty: number) {
    write(qty > 0 ? read().map((l) => (l.key === key ? { ...l, qty } : l)) : read().filter((l) => l.key !== key));
  },
  remove(key: string) {
    write(read().filter((l) => l.key !== key));
  },
};
