"use client";

import { useSyncExternalStore } from "react";

export const CURRENCIES = [
  { value: "ae", label: "AED" },
  { value: "in", label: "₹ INR" },
  { value: "uk", label: "£ GBP" },
  { value: "ca", label: "CA$" },
  { value: "us", label: "$ USD" },
] as const;

const EVENT = "ig-cur";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const read = () => document.documentElement.dataset.cur ?? "us";

export function setCurrency(v: string) {
  document.documentElement.dataset.cur = v;
  document.cookie = `ig_cur=${v}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event(EVENT));
}

export function CurrencySwitch({ className }: { className?: string }) {
  const cur = useSyncExternalStore(subscribe, read, () => "us");
  return (
    <select
      aria-label="Currency"
      value={cur}
      onChange={(e) => setCurrency(e.target.value)}
      className={`h-8 cursor-pointer rounded-s bg-surface px-2 text-caption shadow-ring mono ${className ?? ""}`}
    >
      {CURRENCIES.map((c) => (
        <option key={c.value} value={c.value}>
          {c.label}
        </option>
      ))}
    </select>
  );
}
