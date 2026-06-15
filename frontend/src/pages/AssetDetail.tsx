import { useState, type ReactNode } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, TrendingUp, TrendingDown } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import TvlAreaChart from '../components/TvlAreaChart';
import ErrorBanner from '../components/ErrorBanner';
import IssuerLogo from '../components/IssuerLogo';
import StatCard from '../components/StatCard';
import RangeSelector, { type Range } from '../components/RangeSelector';
import { PageSkeleton } from '../components/Skeleton';
import {
  formatTvl, formatPct, formatApy, formatNumber, formatPrice,
  formatDate, truncateAddress, explorerUrl,
} from '../utils/format';
import type { AssetDetail as AssetDetailType } from '../types';

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: asset, loading, error, refetch } = useApi<AssetDetailType>(
    `/api/assets/${encodeURIComponent(id ?? '')}`
  );
  const [range, setRange] = useState<Range>(null);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!asset) return null;

  const isPositive = asset.change24h >= 0;
  const explorer = explorerUrl(asset.chain, asset.contractAddress);
  const isPrice = asset.historyKind === 'price';

  const chartData = asset.history.map(p => ({ date: p.date, tvl: p.value }));
  const slicedChart = range ? chartData.slice(-range) : chartData;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Back nav */}
      <Link
        to="/assets"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-200"
      >
        <ArrowLeft size={14} />
        Back to Assets
      </Link>

      {/* Header */}
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IssuerLogo
              src={asset.logoUrl}
              initials={asset.logo}
              color={asset.color}
              name={asset.issuerName}
              size={56}
            />
            <div>
              <h1 className="num text-2xl font-bold tracking-tight text-zinc-100">{asset.symbol}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="badge">{asset.category}</span>
                <span className="badge text-zinc-300">{asset.chain}</span>
                <Link
                  to={`/issuers/${asset.issuerId}`}
                  className="text-xs text-zinc-500 transition-colors hover:text-accent-pink"
                >
                  by {asset.issuerName}
                </Link>
              </div>
            </div>
          </div>
          {explorer && (
            <a
              href={explorer}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-bg-border px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-200"
            >
              View on explorer
              <ExternalLink size={11} />
            </a>
          )}
        </div>
        {asset.description && (
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">{asset.description}</p>
        )}
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Market Cap" value={formatTvl(asset.marketCap)} change={asset.change24h} />
        <StatCard label="Price" value={asset.price != null ? formatPrice(asset.price) : '—'} />
        <StatCard label="7d Change" value={formatPct(asset.change7d)} />
        <StatCard label="APY" value={formatApy(asset.apy)} sub="est. yield" />
        <StatCard label="Holders (est.)" value={formatNumber(asset.holderCount)} />
        <StatCard
          label="Supply"
          value={asset.supply != null ? formatNumber(asset.supply) : '—'}
          sub={asset.supply != null ? asset.symbol : undefined}
        />
      </div>

      {/* History chart */}
      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="card-title">{isPrice ? 'Price History' : 'Market Cap History'}</h2>
          {chartData.length > 1 && <RangeSelector value={range} onChange={setRange} />}
        </div>
        {chartData.length > 1 ? (
          <TvlAreaChart
            data={slicedChart}
            color={asset.color}
            height={240}
            formatValue={isPrice ? formatPrice : formatTvl}
            formatAxis={isPrice ? formatPrice : undefined}
          />
        ) : (
          <p className="py-12 text-center text-sm text-zinc-500">
            No historical data available for this token.
          </p>
        )}
      </div>

      {/* Token details */}
      <div className="card">
        <h2 className="card-title mb-4">Token Details</h2>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <Detail label="Chain" value={asset.chain} />
          <Detail
            label="Contract"
            value={
              explorer ? (
                <a
                  href={explorer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="num inline-flex items-center gap-1 text-zinc-300 transition-colors hover:text-accent-pink"
                >
                  {truncateAddress(asset.contractAddress)}
                  <ExternalLink size={10} />
                </a>
              ) : (
                <span className="text-zinc-500">—</span>
              )
            }
          />
          <Detail label="Decimals" value={asset.decimals != null ? String(asset.decimals) : '—'} />
          <Detail label="Launch Date" value={asset.launchDate ? formatDate(asset.launchDate) : '—'} />
          <Detail
            label="Current Price"
            value={asset.price != null ? formatPrice(asset.price) : '—'}
          />
          <Detail label="Category" value={asset.category} />
        </dl>
      </div>

      {/* Other deployments by the same issuer */}
      {asset.siblings.length > 0 && (
        <div className="card">
          <h2 className="card-title mb-4">Other {asset.issuerName} Deployments</h2>
          <div className="flex flex-wrap gap-2">
            {asset.siblings.map(s => (
              <Link
                key={`${s.symbol}-${s.chain}`}
                to={`/assets/${encodeURIComponent(`${asset.issuerId}-${s.symbol}-${s.chain}`)}`}
                className="flex items-center gap-2 rounded-lg border border-bg-border bg-bg-card px-3 py-2 text-xs transition-colors hover:border-accent-pink/50 hover:text-accent-pink"
              >
                <span className="num font-semibold">{s.symbol}</span>
                <span className="text-zinc-500">{s.chain}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 24h change footnote */}
      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
        24h market-cap change:
        <span className={`inline-flex items-center gap-0.5 font-semibold ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
          {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {formatPct(asset.change24h)}
        </span>
      </p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-bg-border/40 pb-2">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="font-medium text-zinc-200">{value}</dd>
    </div>
  );
}
