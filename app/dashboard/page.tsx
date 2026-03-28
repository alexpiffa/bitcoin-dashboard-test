import { BalanceCard } from "@/components/dashboard/balance-card";
import { PriceChart } from "@/components/dashboard/price-chart";
import { fetchBtcMarket7d, formatLastUpdatedLabel } from "@/lib/coingecko";

export default async function DashboardPage() {
  let snapshot: Awaited<ReturnType<typeof fetchBtcMarket7d>> | null = null;
  let priceError: string | null = null;
  try {
    snapshot = await fetchBtcMarket7d();
  } catch {
    priceError = "Could not load live price. Try again in a moment.";
  }

  const btcPriceUsd = snapshot != null ? Number(snapshot.lastUsd) : null;
  const btcPriceEur = snapshot != null ? Number(snapshot.lastEur) : null;
  const change24hPct = snapshot != null ? Number(snapshot.change24hPct) : null;

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
          Overview
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--muted-foreground)]">
          Your portfolio at a glance.
        </p>
        {snapshot ? (
          <p className="pt-1 text-[12px] tabular-nums text-[var(--muted)]">
            {formatLastUpdatedLabel(snapshot.lastUpdatedAt)}
          </p>
        ) : null}
      </header>

      <BalanceCard
        btcPriceUsd={btcPriceUsd}
        btcPriceEur={btcPriceEur}
        change24hPct={change24hPct}
      />

      <PriceChart
        pricesUsd={snapshot?.pricesUsd ?? []}
        pricesEur={snapshot?.pricesEur ?? []}
        headlineUsd={snapshot?.lastUsd ?? 0}
        headlineEur={snapshot?.lastEur ?? 0}
        subtitle="Last 7 days · CoinGecko"
        errorMessage={priceError ?? undefined}
      />
    </div>
  );
}
