import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import ChainBarChart from '../components/ChainBarChart';
import StackedAreaChart from '../components/StackedAreaChart';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { PageSkeleton } from '../components/Skeleton';
import { formatTvl } from '../utils/format';
import type { ChainData, CategoryHistoryPoint } from '../types';

const CHAIN_COLORS: Record<string, string> = {
  Ethereum: '#627eea',
  Polygon: '#8247e5',
  Avalanche: '#e84142',
  Solana: '#9945ff',
  Base: '#0052ff',
  Arbitrum: '#12aaff',
  Stellar: '#7dd3fc',
  Optimism: '#ff0420',
  Tron: '#eb0029',
};

const CATEGORY_ORDER = [
  'Tokenized Treasury',
  'Private Credit',
  'Real Estate',
  'Commodity',
  'Tokenized Fund',
  'Tokenized Bond',
  'Tokenized Equity',
];

function chainColor(chain: string): string {
  return CHAIN_COLORS[chain] ?? '#5b9dff';
}

export default function Chains() {
  const { data, loading, error, refetch } = useApi<ChainData[]>('/api/chains');
  const catHistory = useApi<CategoryHistoryPoint[]>('/api/overview/history/categories');

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!data) return null;

  const totalTvl = data.reduce((s, c) => s + c.tvl, 0);
  const barData = data.slice(0, 8).map(c => ({ chain: c.chain, tvl: c.tvl }));

  const activeCategories = catHistory.data?.length
    ? CATEGORY_ORDER.filter(cat => catHistory.data!.some(pt => (pt[cat] as number) > 0))
    : [];

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader title="Chains" subtitle="RWA market cap distribution across blockchains." />

      {/* Bar chart */}
      <div className="card">
        <h2 className="card-title mb-3">Market Cap by Chain</h2>
        <ChainBarChart data={barData} />
      </div>

      {/* Category stacked area over time */}
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">Category Growth Over Time</h2>
          {!catHistory.loading && catHistory.data && (
            <span className="badge">{catHistory.data.length} days of data</span>
          )}
        </div>
        {catHistory.loading ? (
          <LoadingSpinner text="Loading chart…" />
        ) : (
          <StackedAreaChart
            data={(catHistory.data ?? []) as Record<string, number | string>[]}
            categories={activeCategories}
            height={260}
          />
        )}
      </div>

      {/* Chain dominance table */}
      <div className="card">
        <h2 className="card-title mb-4">Chain Dominance</h2>
        <div className="space-y-2.5">
          {data.map((chain, idx) => {
            const pct = totalTvl > 0 ? (chain.tvl / totalTvl) * 100 : 0;
            const color = chainColor(chain.chain);
            return (
              <div key={chain.chain} className="flex items-center gap-3 text-xs">
                <span className="num w-5 text-zinc-600">#{idx + 1}</span>
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                <span className="w-20 shrink-0 font-medium text-zinc-200">{chain.chain}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg-hover">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="num w-10 text-right text-zinc-400">{pct.toFixed(1)}%</span>
                <span className="num w-20 text-right font-semibold text-white">{formatTvl(chain.tvl)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chain cards grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((chain, idx) => {
          const pct = totalTvl > 0 ? (chain.tvl / totalTvl) * 100 : 0;
          const color = chainColor(chain.chain);
          return (
            <div key={chain.chain} className="card card-hover">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ background: color }} />
                  <span className="font-semibold text-white">{chain.chain}</span>
                </div>
                <span className="num text-xs text-zinc-500">#{idx + 1}</span>
              </div>
              <p className="num text-xl font-bold text-white">{formatTvl(chain.tvl)}</p>
              <p className="mt-0.5 text-xs text-zinc-500">{pct.toFixed(1)}% of total RWA Mcap</p>

              <div className="mt-3 h-1 overflow-hidden rounded-full bg-bg-hover">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>

              <div className="mt-3.5">
                <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Issuers on this chain
                </p>
                <div className="flex flex-wrap gap-1">
                  {chain.issuers.slice(0, 5).map(i => (
                    <span key={i.id} className="badge text-zinc-300">
                      {i.name}
                    </span>
                  ))}
                  {chain.issuers.length > 5 && (
                    <span className="badge">+{chain.issuers.length - 5} more</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
