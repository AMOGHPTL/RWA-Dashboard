import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Globe, TrendingUp, TrendingDown } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import TvlAreaChart from '../components/TvlAreaChart';
import ErrorBanner from '../components/ErrorBanner';
import IssuerLogo from '../components/IssuerLogo';
import RangeSelector, { type Range } from '../components/RangeSelector';
import { PageSkeleton } from '../components/Skeleton';
import { formatTvl, formatPct, formatApy, formatNumber, formatDate, truncateAddress } from '../utils/format';
import type { Issuer } from '../types';

export default function IssuerDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: issuer, loading, error, refetch } = useApi<Issuer>(`/api/issuers/${id}`);
  const [range, setRange] = useState<Range>(null);

  const change30d = useMemo(() => {
    const h = issuer?.history;
    if (!h || h.length < 2) return null;
    const current = h[h.length - 1].tvl;
    const past = h.length > 30 ? h[h.length - 31].tvl : h[0].tvl;
    return past > 0 ? +((current - past) / past * 100).toFixed(2) : null;
  }, [issuer?.history]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!issuer) return null;

  const isPositive = issuer.tvl24hChange >= 0;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Back nav */}
      <Link
        to="/issuers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-200"
      >
        <ArrowLeft size={14} />
        Back to Issuers
      </Link>

      {/* Header */}
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IssuerLogo
              src={issuer.logoUrl}
              initials={issuer.logo}
              color={issuer.color}
              name={issuer.name}
              size={56}
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100">{issuer.name}</h1>
              <span className="badge mt-1 inline-block">{issuer.category}</span>
            </div>
          </div>
          <a
            href={issuer.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-bg-border px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-200"
          >
            <Globe size={12} />
            Website
            <ExternalLink size={11} />
          </a>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400">{issuer.description}</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <div className="card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Market Cap</p>
          <p className="num mt-1.5 text-xl font-bold text-zinc-100">{formatTvl(issuer.tvl)}</p>
          <span className={`mt-1.5 flex items-center gap-0.5 text-xs font-semibold ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
            {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {formatPct(issuer.tvl24hChange)} 24h
          </span>
        </div>
        <div className="card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">7d Change</p>
          <p className={`num mt-1.5 text-xl font-bold ${issuer.tvl7dChange >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
            {formatPct(issuer.tvl7dChange)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">weekly</p>
        </div>
        <div className="card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">30d Change</p>
          {change30d != null ? (
            <p className={`num mt-1.5 text-xl font-bold ${change30d >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
              {formatPct(change30d)}
            </p>
          ) : (
            <p className="mt-1.5 text-xl font-bold text-zinc-500">N/A</p>
          )}
          <p className="mt-1.5 text-xs text-zinc-500">monthly</p>
        </div>
        <div className="card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Holders (est.)</p>
          <p className="num mt-1.5 text-xl font-bold text-zinc-100">{formatNumber(issuer.holderCount)}</p>
          <p className="mt-1.5 text-xs text-zinc-500">on-chain addresses</p>
        </div>
        <div className="card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">APY</p>
          <p className={`num mt-1.5 text-xl font-bold ${issuer.apy > 0 ? 'text-accent-green' : 'text-zinc-500'}`}>
            {formatApy(issuer.apy)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">on-chain yield</p>
        </div>
      </div>

      {/* TVL history chart */}
      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="card-title">Market Cap History</h2>
          <RangeSelector value={range} onChange={setRange} />
        </div>
        <TvlAreaChart
          data={range ? (issuer.history ?? []).slice(-range) : (issuer.history ?? [])}
          color={issuer.color}
          height={220}
        />
      </div>

      {/* Deployments */}
      <div className="card">
        <h2 className="card-title mb-3">On-Chain Deployments</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-bg-border text-left">
                <th className="th pr-4">Chain</th>
                <th className="th pr-4">Symbol</th>
                <th className="th pr-4">Contract</th>
                <th className="th hidden pr-4 md:table-cell">Decimals</th>
                <th className="th hidden sm:table-cell">Launch Date</th>
              </tr>
            </thead>
            <tbody>
              {issuer.assets.map((asset, idx) => (
                <tr key={idx} className="border-b border-bg-border/40 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-zinc-100">{asset.chain}</td>
                  <td className="py-2.5 pr-4">
                    <span className="num rounded-md bg-accent-pink/10 px-1.5 py-0.5 text-xs font-medium text-accent-pink">
                      {asset.symbol}
                    </span>
                  </td>
                  <td className="num py-2.5 pr-4 text-xs text-zinc-400">
                    {truncateAddress(asset.contractAddress)}
                  </td>
                  <td className="num hidden py-2.5 pr-4 text-xs text-zinc-400 md:table-cell">
                    {asset.decimals}
                  </td>
                  <td className="hidden py-2.5 text-xs text-zinc-400 sm:table-cell">
                    {formatDate(asset.launchDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chain TVL breakdown */}
      {Object.keys(issuer.chainTvls).length > 0 && (
        <div className="card">
          <h2 className="card-title mb-4">Market Cap by Chain</h2>
          <div className="space-y-2.5">
            {Object.entries(issuer.chainTvls)
              .filter(([, v]) => typeof v === 'number' && v > 0)
              .sort(([, a], [, b]) => (b as number) - (a as number))
              .map(([chain, tvl]) => {
                const pct = issuer.tvl > 0 ? ((tvl as number) / issuer.tvl) * 100 : 0;
                return (
                  <div key={chain}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-300">{chain}</span>
                      <span className="num text-zinc-400">{formatTvl(tvl as number)} ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-bg-hover">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-accent-pink to-accent-pink-light"
                        style={{ width: `${pct}%` }}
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

