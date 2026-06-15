import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import TvlAreaChart from '../components/TvlAreaChart';
import CategoryPieChart from '../components/CategoryPieChart';
import ChainBarChart from '../components/ChainBarChart';
import StackedAreaChart from '../components/StackedAreaChart';
import IssuerTable from '../components/IssuerTable';
import RangeSelector, { type Range } from '../components/RangeSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { PageSkeleton } from '../components/Skeleton';
import { formatTvl, formatApy } from '../utils/format';
import type { Overview as OverviewData, TvlPoint, CategoryHistoryPoint } from '../types';

const CATEGORY_ORDER = [
  'Bonds',
  'Private Credit',
  'Real Estate',
  'Commodity',
  'Tokenized Fund',
  'Tokenized Equity',
];

export default function Overview() {
  const overview = useApi<OverviewData>('/api/overview');
  const history = useApi<TvlPoint[]>('/api/overview/history');
  const catHistory = useApi<CategoryHistoryPoint[]>('/api/overview/history/categories');
  const [tvlRange, setTvlRange] = useState<Range>(null);
  const [catRange, setCatRange] = useState<Range>(null);

  // 30d change computed from history (DeFiLlama summary endpoints don't expose change_1m)
  const change30d = useMemo(() => {
    const h = history.data;
    if (!h || h.length < 2) return 0;
    const current = h[h.length - 1].tvl;
    const past = h.length > 30 ? h[h.length - 31].tvl : h[0].tvl;
    return past > 0 ? +((current - past) / past * 100).toFixed(2) : 0;
  }, [history.data]);

  if (overview.loading) return <PageSkeleton />;
  if (overview.error) return (
    <ErrorBanner message={`Failed to load overview: ${overview.error}`} onRetry={overview.refetch} />
  );
  const d = overview.data!;

  const slicedHistory = history.data ? (tvlRange ? history.data.slice(-tvlRange) : history.data) : [];
  const slicedCatHistory = catHistory.data ? (catRange ? catHistory.data.slice(-catRange) : catHistory.data) : [];

  // Derive active categories from the category history data
  const activeCategories = catHistory.data?.length
    ? CATEGORY_ORDER.filter(cat => catHistory.data!.some(pt => (pt[cat] as number) > 0))
    : [];

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Tokenized RWA Overview"
        subtitle="On-chain market cap for tokenized real-world assets — all issuers tracked by DeFiLlama."
      />

      {/* Stat cards — row 1: TVL + changes */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Total Market Cap"
          value={formatTvl(d.totalTvl)}
          change={d.tvl24hChangePct}
          sub="24h change"
        />
        <StatCard
          label="7d Change"
          value={`${d.tvl7dChangePct >= 0 ? '+' : ''}${d.tvl7dChangePct.toFixed(2)}%`}
          change={d.tvl7dChangePct}
          sub="weekly"
        />
        <StatCard
          label="30d Change"
          value={history.loading ? '…' : `${change30d >= 0 ? '+' : ''}${change30d.toFixed(2)}%`}
          change={change30d}
          sub="monthly"
        />
        <StatCard
          label="Avg Yield"
          value={formatApy(d.avgYield)}
          sub="across yield-bearing assets"
        />
      </div>

      {/* Stat cards — row 2: counts */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Issuers Tracked" value={String(d.totalIssuers)} sub="protocols" />
        <StatCard label="Token Deployments" value={String(d.totalAssets)} sub="cross-chain" />
        <StatCard label="Asset Categories" value={String(d.totalCategories)} sub="asset classes" />
      </div>

      {/* Total TVL chart */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">Total RWA Market Cap</h2>
          <RangeSelector value={tvlRange} onChange={setTvlRange} />
        </div>
        {history.loading ? (
          <LoadingSpinner text="Loading chart…" />
        ) : (
          <TvlAreaChart data={slicedHistory} height={220} />
        )}
      </div>

      {/* Category stacked area chart */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">Market Cap by Category Over Time</h2>
          <RangeSelector value={catRange} onChange={setCatRange} />
        </div>
        {catHistory.loading ? (
          <LoadingSpinner text="Loading chart…" />
        ) : (
          <StackedAreaChart
            data={slicedCatHistory as Record<string, number | string>[]}
            categories={activeCategories}
            height={260}
          />
        )}
      </div>

      {/* Dominance breakdown */}
      <div className="card">
        <h2 className="card-title mb-4">Category Dominance</h2>
        <div className="space-y-2.5">
          {d.categoryBreakdown.map(cat => (
            <div key={cat.category} className="flex items-center gap-3 text-xs">
              <span className="w-36 shrink-0 truncate font-medium text-zinc-300">{cat.category}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-hover">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-pink to-accent-pink-light transition-all"
                  style={{ width: `${cat.dominancePct}%` }}
                />
              </div>
              <span className="num w-12 text-right text-zinc-400">{cat.dominancePct}%</span>
              <span className="num w-20 text-right font-medium text-zinc-100">{formatTvl(cat.tvl)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Category pie + Chain bar */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="card-title mb-3">Market Cap by Category</h2>
          <CategoryPieChart data={d.categoryBreakdown} />
        </div>
        <div className="card">
          <h2 className="card-title mb-3">Market Cap by Chain</h2>
          <ChainBarChart data={d.chainBreakdown} />
        </div>
      </div>

      {/* Top issuers table */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">Top Issuers</h2>
          <Link to="/issuers" className="text-xs font-medium text-accent-pink hover:underline">
            View all â†’
          </Link>
        </div>
        <IssuerTable issuers={d.topIssuers} />
      </div>
    </div>
  );
}

