import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import CategoryPieChart from '../components/CategoryPieChart';
import IssuerTable from '../components/IssuerTable';
import ErrorBanner from '../components/ErrorBanner';
import { PageSkeleton } from '../components/Skeleton';
import { CATEGORY_COLORS } from '../components/StackedAreaChart';
import { formatTvl, formatApy } from '../utils/format';
import type { CategoryData } from '../types';

export default function Categories() {
  const { data, loading, error, refetch } = useApi<CategoryData[]>('/api/categories');
  const [expanded, setExpanded] = useState<string | null>(null);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!data) return null;

  const pieData = data.map(c => ({ category: c.category, tvl: c.tvl }));
  const totalTvl = data.reduce((s, c) => s + c.tvl, 0);

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader title="Categories" subtitle="RWA market cap breakdown by asset class." />

      {/* Pie chart + summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="card-title mb-2">Market Cap Distribution</h2>
          <CategoryPieChart data={pieData} />
        </div>
        <div className="card">
          <h2 className="card-title mb-4">Category Summary</h2>
          <div className="space-y-3.5">
            {data.map(cat => {
              const pct = totalTvl > 0 ? (cat.tvl / totalTvl) * 100 : 0;
              const color = CATEGORY_COLORS[cat.category] ?? '#5b9dff';
              return (
                <div key={cat.category}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">{cat.category}</span>
                    <div className="flex items-center gap-3 text-zinc-400">
                      <span>{cat.count} issuers</span>
                      <span className="font-medium text-accent-green">Avg {formatApy(cat.avgApy)} APY</span>
                      <span className="num font-semibold text-zinc-100">{formatTvl(cat.tvl)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-hover">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category accordions */}
      <div className="space-y-2">
        {data.map(cat => {
          const isOpen = expanded === cat.category;
          return (
            <div
              key={cat.category}
              className={`card !p-0 transition-colors ${isOpen ? 'border-zinc-600/60' : ''}`}
            >
              <button
                onClick={() => setExpanded(isOpen ? null : cat.category)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left transition-colors hover:bg-bg-hover/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ background: CATEGORY_COLORS[cat.category] ?? '#5b9dff' }}
                  />
                  <span className="font-semibold text-zinc-100">{cat.category}</span>
                  <span className="badge">{cat.count} issuers</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="num text-sm font-semibold text-zinc-100">{formatTvl(cat.tvl)}</span>
                  {isOpen ? (
                    <ChevronUp size={16} className="text-zinc-500" />
                  ) : (
                    <ChevronDown size={16} className="text-zinc-500" />
                  )}
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-bg-border px-4 pb-4 pt-3">
                  <IssuerTable issuers={cat.issuers} showRank={false} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

