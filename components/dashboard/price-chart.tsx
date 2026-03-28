"use client";

import { useDisplayCurrency } from "@/components/dashboard/currency-context";
import { useMemo } from "react";

function buildAreaPath(values: number[], width: number, height: number, pad: number) {
  if (values.length < 2) return { line: "", area: "" };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW;
    const y = pad + innerH - ((v - min) / range) * innerH;
    return { x, y };
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const first = pts[0];
  const last = pts[pts.length - 1];
  const area = `${line} L ${last.x.toFixed(1)} ${height - pad} L ${first.x.toFixed(1)} ${height - pad} Z`;
  return { line, area };
}

export type PriceChartProps = {
  title?: string;
  subtitle?: string;
  pricesUsd: number[];
  pricesEur: number[];
  headlineUsd: number;
  headlineEur: number;
  errorMessage?: string;
};

export function PriceChart({
  title = "Bitcoin price",
  subtitle = "Last 7 days",
  pricesUsd,
  pricesEur,
  headlineUsd,
  headlineEur,
  errorMessage,
}: PriceChartProps) {
  const { currency } = useDisplayCurrency();

  const prices = currency === "usd" ? pricesUsd : pricesEur;
  const headline = currency === "usd" ? headlineUsd : headlineEur;

  const formatted = useMemo(() => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(headline);
  }, [currency, headline]);

  const w = 720;
  const h = 200;
  const pad = 12;
  const hasChart = prices.length >= 2 && !errorMessage;
  const { line, area } = hasChart ? buildAreaPath(prices, w, h, pad) : { line: "", area: "" };

  return (
    <section
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[0_1px_0_0_var(--border-strong)_inset]"
      aria-label={title}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[13px] font-medium tracking-wide text-[var(--muted-foreground)]">
            {title}
          </h2>
          <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[var(--foreground)]">
            {errorMessage ? "—" : formatted}
          </p>
          <p className="mt-1 text-[12px] text-[var(--muted)]">
            {errorMessage ?? subtitle}
          </p>
        </div>
      </div>
      <div className="mt-8 overflow-hidden rounded-xl bg-[var(--page-bg)]/60">
        {hasChart ? (
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="h-[200px] w-full"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${title} chart, last 7 days`}
          >
            <defs>
              <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill="url(#chartFill)" />
            <path
              d={line}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : (
          <div
            className="flex h-[200px] items-center justify-center px-4 text-center text-[13px] text-[var(--muted-foreground)]"
            role="status"
          >
            {errorMessage ?? "Not enough data to draw the chart."}
          </div>
        )}
      </div>
    </section>
  );
}
