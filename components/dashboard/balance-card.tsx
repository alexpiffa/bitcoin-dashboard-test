"use client";

import { useDisplayCurrency } from "@/components/dashboard/currency-context";
import { BTC_AVG_BUY_USD_STORAGE_KEY, BTC_BALANCE_STORAGE_KEY } from "@/lib/constants";
import { useEffect, useMemo, useRef, useState } from "react";

function formatChange(pct: number | null) {
  if (pct == null) return { text: "—", positive: true as boolean };
  const sign = pct >= 0 ? "+" : "";
  return { text: `${sign}${pct.toFixed(1)}%`, positive: pct >= 0 };
}

function readStoredBtc(): number {
  try {
    const raw = localStorage.getItem(BTC_BALANCE_STORAGE_KEY);
    if (raw == null) return 0;
    const n = parseFloat(raw);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

function readStoredAvgBuyUsd(): string {
  try {
    const raw = localStorage.getItem(BTC_AVG_BUY_USD_STORAGE_KEY);
    if (raw == null || raw.trim() === "") return "";
    const n = parseFloat(raw);
    return Number.isFinite(n) && n > 0 ? raw.trim() : "";
  } catch {
    return "";
  }
}

type PlDirection = "up" | "down" | "flat";

function PlArrowIcon({ direction }: { direction: PlDirection }) {
  const cls = "h-[1em] w-[1em] shrink-0 translate-y-px";
  if (direction === "flat") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
        <path d="M5 12h14" />
      </svg>
    );
  }
  if (direction === "up") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m18 15-6-6-6 6" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

type BalanceCardProps = {
  btcPriceUsd: number | null;
  btcPriceEur: number | null;
  change24hPct: number | null;
};

export function BalanceCard({ btcPriceUsd, btcPriceEur, change24hPct }: BalanceCardProps) {
  const { currency } = useDisplayCurrency();
  const [btcInput, setBtcInput] = useState("0");
  const [avgBuyInput, setAvgBuyInput] = useState("");
  const [mounted, setMounted] = useState(false);

  const fiatFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency === "usd" ? "USD" : "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [currency],
  );

  const usdFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [],
  );

  const usdCompactFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        notation: "compact",
        compactDisplay: "short",
        maximumFractionDigits: 2,
      }),
    [],
  );

  const plPctFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
        signDisplay: "always",
      }),
    [],
  );

  useEffect(() => {
    const n = readStoredBtc();
    setBtcInput(n === 0 ? "0" : String(n));
    const avg = readStoredAvgBuyUsd();
    if (avg !== "") {
      const parsed = parseFloat(avg);
      setAvgBuyInput(Number.isFinite(parsed) ? String(parsed) : "");
    }
    setMounted(true);
  }, []);

  const btcBalance = (() => {
    const n = parseFloat(btcInput);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  })();

  const btcPriceFiat = currency === "usd" ? btcPriceUsd : btcPriceEur;
  const fiatTotal =
    btcPriceFiat != null && Number.isFinite(btcPriceFiat) ? btcBalance * btcPriceFiat : null;
  const { text: changePct, positive: changePositive } = formatChange(change24hPct);
  const prevFiat = useRef<number | null>(null);
  const isFirstFiat = useRef(true);
  const [fiatPulseKey, setFiatPulseKey] = useState(0);

  useEffect(() => {
    if (fiatTotal == null) {
      prevFiat.current = null;
      isFirstFiat.current = true;
      return;
    }
    if (isFirstFiat.current) {
      isFirstFiat.current = false;
      prevFiat.current = fiatTotal;
      return;
    }
    if (prevFiat.current !== null && prevFiat.current !== fiatTotal) {
      setFiatPulseKey((k) => k + 1);
    }
    prevFiat.current = fiatTotal;
  }, [fiatTotal]);

  const fiatDisplay = fiatTotal != null ? fiatFormatter.format(fiatTotal) : "—";

  const avgBuyUsd = (() => {
    const n = parseFloat(avgBuyInput);
    return Number.isFinite(n) && n > 0 ? n : null;
  })();

  const plUsd =
    avgBuyUsd != null && btcPriceUsd != null && Number.isFinite(btcPriceUsd) && btcBalance > 0
      ? btcBalance * (btcPriceUsd - avgBuyUsd)
      : avgBuyUsd != null && btcPriceUsd != null && Number.isFinite(btcPriceUsd) && btcBalance === 0
        ? 0
        : null;

  const plPct =
    avgBuyUsd != null && btcPriceUsd != null && Number.isFinite(btcPriceUsd) && btcBalance > 0
      ? ((btcPriceUsd - avgBuyUsd) / avgBuyUsd) * 100
      : null;

  const plPositive = plUsd != null ? plUsd >= 0 : true;

  const plDirection: PlDirection =
    plUsd != null ? (plUsd > 0 ? "up" : plUsd < 0 ? "down" : "flat") : "flat";

  function formatPlMoney(amount: number): string {
    const abs = Math.abs(amount);
    const fmt = abs >= 1_000_000 ? usdCompactFormatter : usdFormatter;
    if (amount > 0) return `+${fmt.format(amount)}`;
    return fmt.format(amount);
  }

  function onBtcInputChange(value: string) {
    setBtcInput(value);
    const n = parseFloat(value);
    if (Number.isFinite(n) && n >= 0) {
      localStorage.setItem(BTC_BALANCE_STORAGE_KEY, String(n));
    }
  }

  function onBtcInputBlur() {
    const n = parseFloat(btcInput);
    if (!Number.isFinite(n) || n < 0 || btcInput.trim() === "") {
      setBtcInput("0");
      localStorage.setItem(BTC_BALANCE_STORAGE_KEY, "0");
      return;
    }
    setBtcInput(String(n));
    localStorage.setItem(BTC_BALANCE_STORAGE_KEY, String(n));
  }

  function onAvgBuyChange(value: string) {
    setAvgBuyInput(value);
  }

  function onAvgBuyBlur() {
    const n = parseFloat(avgBuyInput);
    if (!Number.isFinite(n) || n <= 0 || avgBuyInput.trim() === "") {
      setAvgBuyInput("");
      try {
        localStorage.removeItem(BTC_AVG_BUY_USD_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      return;
    }
    setAvgBuyInput(String(n));
    localStorage.setItem(BTC_AVG_BUY_USD_STORAGE_KEY, String(n));
  }

  return (
    <section
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_1px_0_0_var(--border-strong)_inset]"
      aria-label="Balance"
    >
      <p className="text-[13px] font-medium tracking-wide text-[var(--muted-foreground)]">
        Total balance
      </p>
      <div className="mt-3 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
        <label htmlFor="btc-holdings" className="sr-only">
          BTC amount
        </label>
        <input
          id="btc-holdings"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          disabled={!mounted}
          value={btcInput}
          onChange={(e) => onBtcInputChange(e.target.value)}
          onBlur={onBtcInputBlur}
          className="min-w-0 max-w-[16ch] border-b border-transparent bg-transparent font-mono text-4xl font-medium tracking-tight text-[var(--foreground)] tabular-nums outline-none transition-[border-color] placeholder:text-[var(--muted)] focus:border-[var(--accent)] disabled:opacity-60"
        />
        <span className="text-2xl font-normal text-[var(--muted-foreground)]">BTC</span>
      </div>
      <p className="mt-2 font-mono text-lg tabular-nums text-[var(--muted-foreground)]">
        {fiatTotal != null ? (
          <span
            key={fiatPulseKey}
            className={`-mx-1 inline-block rounded-md px-1 py-0.5${
              fiatPulseKey > 0 ? " balance-usd-pulse" : ""
            }`}
          >
            {fiatDisplay}
          </span>
        ) : (
          fiatDisplay
        )}
      </p>

      <div className="mt-5 border-t border-[var(--border)] pt-5">
        <div className="space-y-1">
          <label
            htmlFor="avg-buy-usd"
            className="block text-[13px] font-medium tracking-wide text-[var(--muted-foreground)]"
          >
            Average buy price
          </label>
          <div className="mt-1.5 flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2 gap-y-1">
            <span
              className="select-none font-mono text-xl font-medium tabular-nums text-[var(--muted-foreground)]"
              aria-hidden
            >
              $
            </span>
            <input
              id="avg-buy-usd"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              disabled={!mounted}
              value={avgBuyInput}
              onChange={(e) => onAvgBuyChange(e.target.value)}
              onBlur={onAvgBuyBlur}
              className="min-w-0 flex-1 border-b border-transparent bg-transparent font-mono text-xl font-medium tabular-nums tracking-tight text-[var(--foreground)] outline-none transition-[border-color] placeholder:text-[var(--muted)] placeholder:opacity-70 focus:border-[var(--accent)] disabled:opacity-60 sm:max-w-[14rem]"
            />
            <span className="text-[13px] font-medium text-[var(--muted-foreground)]">USD</span>
          </div>
        </div>

        {plUsd != null && plPct != null ? (
          <div
            className={`mt-4 flex min-h-[1.625rem] max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[15px] font-semibold leading-snug tracking-tight tabular-nums sm:text-base ${
              plDirection === "flat"
                ? "text-[var(--muted-foreground)]"
                : plPositive
                  ? "text-[var(--positive)]"
                  : "text-red-400"
            }`}
            role="status"
            aria-label={
              plDirection === "up"
                ? `Profit ${formatPlMoney(plUsd)} USD, ${plPctFormatter.format(plPct / 100)}`
                : plDirection === "down"
                  ? `Loss ${formatPlMoney(plUsd)} USD, ${plPctFormatter.format(plPct / 100)}`
                  : `Break-even, ${plPctFormatter.format(plPct / 100)}`
            }
          >
            <PlArrowIcon direction={plDirection} />
            <span className="min-w-0">{formatPlMoney(plUsd)}</span>
            <span className="font-medium opacity-70">USD</span>
            <span className="font-normal opacity-35">·</span>
            <span className="min-w-0">{plPctFormatter.format(plPct / 100)}</span>
          </div>
        ) : plUsd === 0 && avgBuyUsd != null && btcPriceUsd != null ? (
          <p className="mt-4 text-[13px] text-[var(--muted-foreground)]">
            {formatPlMoney(0)} USD <span className="font-normal">(no holdings)</span>
          </p>
        ) : avgBuyUsd != null && (btcPriceUsd == null || !Number.isFinite(btcPriceUsd)) ? (
          <p className="mt-4 text-[12px] text-[var(--muted-foreground)]">P/L updates when price loads.</p>
        ) : mounted && avgBuyUsd == null ? (
          <p className="mt-4 text-[12px] leading-snug text-[var(--muted-foreground)]/90">
            Enter your average buy to track P/L.
          </p>
        ) : null}
      </div>
      <p
        className={`mt-5 text-[13px] font-medium tabular-nums ${
          changePositive ? "text-[var(--positive)]" : "text-red-400"
        }`}
      >
        {changePct} <span className="font-normal text-[var(--muted)]">past 24h</span>
      </p>
    </section>
  );
}
