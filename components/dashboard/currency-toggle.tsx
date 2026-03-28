"use client";

import { useDisplayCurrency } from "@/components/dashboard/currency-context";

export function CurrencyToggle() {
  const { currency, setCurrency } = useDisplayCurrency();

  return (
    <div
      className="flex rounded-lg border border-[var(--border)] p-0.5"
      role="group"
      aria-label="Display currency"
    >
      {(["usd", "eur"] as const).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setCurrency(c)}
          className={`rounded-md px-2.5 py-1 text-[12px] font-medium tabular-nums transition-colors ${
            currency === c
              ? "bg-[var(--surface-hover)] text-[var(--foreground)]"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          }`}
        >
          {c.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
