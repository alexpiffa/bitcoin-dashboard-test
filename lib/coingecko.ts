const marketChartUrl = (vs: "usd" | "eur") =>
  `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=${vs}&days=7`;

type MarketChartResponse = {
  prices: [number, number][];
};

function change24hPctFromSeries(series: [number, number][]): number | null {
  if (series.length < 2) return null;
  const last = series[series.length - 1][1];
  const targetMs = Date.now() - 24 * 60 * 60 * 1000;
  let closest = series[0][1];
  let best = Infinity;
  for (const [t, p] of series) {
    const d = Math.abs(t - targetMs);
    if (d < best) {
      best = d;
      closest = p;
    }
  }
  if (closest <= 0) return null;
  return ((last - closest) / closest) * 100;
}

export type BtcMarketSnapshot = {
  /** Fiat closes in time order (hourly-ish for 7d) — for the chart */
  pricesUsd: number[];
  lastUsd: number;
  pricesEur: number[];
  lastEur: number;
  /** Approximate 24h % change (same in any fiat for BTC) */
  change24hPct: number | null;
  /** Unix ms of the latest price sample from CoinGecko */
  lastUpdatedAt: number;
};

/** Human-readable freshness for dashboard copy (evaluated at render time). */
export function formatLastUpdatedLabel(updatedAtMs: number, nowMs = Date.now()) {
  const mins = Math.max(0, Math.floor((nowMs - updatedAtMs) / 60_000));
  if (mins < 1) return "Last updated: just now";
  if (mins === 1) return "Last updated: 1 minute ago";
  return `Last updated: ${mins} minutes ago`;
}

export async function fetchBtcMarket7d(): Promise<BtcMarketSnapshot> {
  const init = {
    next: { revalidate: 120 } as const,
    headers: { Accept: "application/json" },
  };
  const [usdRes, eurRes] = await Promise.all([
    fetch(marketChartUrl("usd"), init),
    fetch(marketChartUrl("eur"), init),
  ]);
  if (!usdRes.ok) {
    throw new Error(`CoinGecko USD error ${usdRes.status}`);
  }
  if (!eurRes.ok) {
    throw new Error(`CoinGecko EUR error ${eurRes.status}`);
  }
  const usdData = (await usdRes.json()) as MarketChartResponse;
  const eurData = (await eurRes.json()) as MarketChartResponse;
  const usdSeries = usdData.prices;
  const eurSeries = eurData.prices;
  if (!Array.isArray(usdSeries) || usdSeries.length < 2) {
    throw new Error("Unexpected CoinGecko USD response");
  }
  if (!Array.isArray(eurSeries) || eurSeries.length < 2) {
    throw new Error("Unexpected CoinGecko EUR response");
  }
  const pricesUsd = usdSeries.map(([, p]) => p);
  const pricesEur = eurSeries.map(([, p]) => p);
  const lastUsd = pricesUsd[pricesUsd.length - 1];
  const lastEur = pricesEur[pricesEur.length - 1];
  const lastUpdatedAt = usdSeries[usdSeries.length - 1][0];
  return {
    pricesUsd,
    lastUsd,
    pricesEur,
    lastEur,
    change24hPct: change24hPctFromSeries(usdSeries),
    lastUpdatedAt,
  };
}
