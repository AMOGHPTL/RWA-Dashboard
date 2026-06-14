import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Trophy, Zap, BarChart2, Link2 } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import ErrorBanner from '../components/ErrorBanner';
import { TableSkeleton } from '../components/Skeleton';
import { CATEGORY_COLORS } from '../components/StackedAreaChart';
import { formatTvl, formatPct } from '../utils/format';
import type { LeaderboardData, Issuer } from '../types';

const CHAIN_COLORS: Record<string, string> = {
  Ethereum: '#627eea',
  Polygon: '#8247e5',
  Avalanche: '#e84142',
  Solana: '#9945ff',
  Base: '#0052ff',
  Arbitrum: '#12aaff',
  Stellar: '#7dd3fc',
  Tron: '#eb0029',
};

type Tab = 'tvl' | 'movers' | 'category' | 'chain';

const RANK_STYLES = ['text-accent-yellow', 'text-zinc-300', 'text-accent-yellow/60'];

function MoverRow({ issuer, showChange }: { issuer: Issuer; showChange: number }) {
  const isPos = showChange >= 0;
  return (
    <div className="flex items-center justify-between border-b border-bg-border/40 py-2.5 last:border-0">
      <div className="flex items-center gap-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white shadow-card"
          style={{ background: issuer.color }}
        >
          {issuer.logo}
        </div>
        <div>
          <Link to={`/issuers/${issuer.id}`} className="text-sm font-semibold text-white transition-colors hover:text-accent-blue">
            {issuer.name}
          </Link>
          <p className="text-[11px] text-zinc-500">{issuer.category}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="num text-sm font-semibold text-white">{formatTvl(issuer.tvl)}</p>
        <span className={`flex items-center justify-end gap-0.5 text-xs font-semibold ${isPos ? 'text-accent-green' : 'text-accent-red'}`}>
          {isPos ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {formatPct(showChange)}
        </span>
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const { data, loading, error, refetch } = useApi<LeaderboardData>('/api/leaderboard');
  const [tab, setTab] = useState<Tab>('tvl');

  if (loading) return <TableSkeleton rows={10} />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!data) return null;

  const totalTvl = data.byTvl.reduce((s, i) => s + i.tvl, 0);

  const tabs: { key: Tab; label: string; icon: typeof Trophy }[] = [
    { key: 'tvl', label: 'Top by Market Cap', icon: Trophy },
    { key: 'movers', label: 'Movers', icon: Zap },
    { key: 'category', label: 'By Category', icon: BarChart2 },
    { key: 'chain', label: 'By Chain', icon: Link2 },
  ];

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader title="Leaderboard" subtitle="Rankings across issuers, categories, and chains." />

      {/* Tab nav */}
      <div className="flex w-fit gap-0.5 rounded-xl border border-bg-border bg-bg-secondary p-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
              tab === key
                ? 'bg-accent-blue/15 text-accent-blue'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* Top by TVL */}
      {tab === 'tvl' && (
        <div className="card">
          <h2 className="card-title mb-4">Top 10 Issuers by Market Cap</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-bg-border text-left">
                  <th className="th pr-3">#</th>
                  <th className="th pr-4">Issuer</th>
                  <th className="th pr-4 text-right">Market Cap</th>
                  <th className="th pr-4 text-right">Share</th>
                  <th className="th hidden pr-4 text-right md:table-cell">24h</th>
                  <th className="th hidden text-right md:table-cell">7d</th>
                </tr>
              </thead>
              <tbody>
                {data.byTvl.map((issuer) => {
                  const share = totalTvl > 0 ? (issuer.tvl / totalTvl) * 100 : 0;
                  return (
                    <tr key={issuer.id} className="table-row">
                      <td className="py-3 pr-3">
                        <span className={`num text-sm font-bold ${RANK_STYLES[issuer.rank - 1] ?? 'text-zinc-600'}`}>
                          {issuer.rank}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white shadow-card"
                            style={{ background: issuer.color }}
                          >
                            {issuer.logo}
                          </div>
                          <div>
                            <Link to={`/issuers/${issuer.id}`} className="font-semibold text-white transition-colors hover:text-accent-blue">
                              {issuer.name}
                            </Link>
                            <p className="text-[11px] text-zinc-500">{issuer.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="num py-3 pr-4 text-right font-semibold text-white">
                        {formatTvl(issuer.tvl)}
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <div>
                          <span className="num text-xs text-zinc-300">{share.toFixed(1)}%</span>
                          <div className="ml-auto mt-1 h-1 w-20 overflow-hidden rounded-full bg-bg-hover">
                            <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-cyan" style={{ width: `${share}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="hidden py-3 pr-4 text-right md:table-cell">
                        <span className={`text-xs font-semibold ${issuer.tvl24hChange >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                          {formatPct(issuer.tvl24hChange)}
                        </span>
                      </td>
                      <td className="hidden py-3 text-right md:table-cell">
                        <span className={`text-xs font-semibold ${issuer.tvl7dChange >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                          {formatPct(issuer.tvl7dChange)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Movers */}
      {tab === 'movers' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Top gainers 24h */}
          <div className="card">
            <h2 className="card-title mb-3 flex items-center gap-1.5">
              <TrendingUp size={14} className="text-accent-green" />
              Top Gainers 24h
            </h2>
            {data.topGainers24h.length === 0 ? (
              <p className="text-xs text-zinc-600">No gainers today</p>
            ) : (
              data.topGainers24h.map(i => (
                <MoverRow key={i.id} issuer={i} showChange={i.tvl24hChange} />
              ))
            )}
          </div>

          {/* Top losers 24h */}
          <div className="card">
            <h2 className="card-title mb-3 flex items-center gap-1.5">
              <TrendingDown size={14} className="text-accent-red" />
              Top Losers 24h
            </h2>
            {data.topLosers24h.length === 0 ? (
              <p className="text-xs text-zinc-600">No losses today</p>
            ) : (
              data.topLosers24h.map(i => (
                <MoverRow key={i.id} issuer={i} showChange={i.tvl24hChange} />
              ))
            )}
          </div>

          {/* Top gainers 7d */}
          <div className="card">
            <h2 className="card-title mb-3 flex items-center gap-1.5">
              <Zap size={14} className="text-accent-blue" />
              Top Gainers 7d
            </h2>
            {data.topGainers7d.length === 0 ? (
              <p className="text-xs text-zinc-600">No data</p>
            ) : (
              data.topGainers7d.map(i => (
                <MoverRow key={i.id} issuer={i} showChange={i.tvl7dChange} />
              ))
            )}
          </div>
        </div>
      )}

      {/* By Category */}
      {tab === 'category' && (
        <div className="card">
          <h2 className="card-title mb-4">Dominance by Category</h2>
          <div className="space-y-3.5">
            {data.byCategory.map((cat, idx) => {
              const color = CATEGORY_COLORS[cat.category] ?? '#5b9dff';
              return (
                <div key={cat.category}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="num text-zinc-500">#{idx + 1}</span>
                      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                      <span className="font-medium text-zinc-200">{cat.category}</span>
                      <span className="text-zinc-600">{cat.count} issuers</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="num font-semibold text-white">{formatTvl(cat.tvl)}</span>
                      <span className="num w-10 text-right text-zinc-400">{cat.dominancePct}%</span>
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg-hover">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${cat.dominancePct}%`, background: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* By Chain */}
      {tab === 'chain' && (
        <div className="card">
          <h2 className="card-title mb-4">Dominance by Chain</h2>
          <div className="space-y-3.5">
            {data.byChain.map((chain, idx) => {
              const color = CHAIN_COLORS[chain.chain] ?? '#5b9dff';
              return (
                <div key={chain.chain}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="num text-zinc-500">#{idx + 1}</span>
                      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                      <span className="font-medium text-zinc-200">{chain.chain}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="num font-semibold text-white">{formatTvl(chain.tvl)}</span>
                      <span className="num w-10 text-right text-zinc-400">{chain.dominancePct}%</span>
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg-hover">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${chain.dominancePct}%`, background: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
