import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronUp, ChevronDown, TrendingUp, TrendingDown, ExternalLink } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import IssuerLogo from '../components/IssuerLogo';
import { TableSkeleton } from '../components/Skeleton';
import { formatTvl, formatPct, formatApy, formatNumber, formatPrice, truncateAddress, explorerUrl } from '../utils/format';
import type { Asset } from '../types';

type SortKey = 'marketCap' | 'change24h' | 'change7d' | 'apy' | 'holderCount';
type SortDir = 'asc' | 'desc';

const ALL_CHAINS = ['All', 'Ethereum', 'Polygon', 'Solana', 'Base', 'Arbitrum', 'Avalanche', 'Stellar', 'Tron'];
const ALL_CATEGORIES = ['All', 'Tokenized Treasury', 'Private Credit', 'Real Estate', 'Commodity', 'Tokenized Bond', 'Tokenized Equity', 'Tokenized Fund'];

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronDown size={11} className="text-zinc-600" />;
  return dir === 'desc' ? <ChevronDown size={11} className="text-accent-pink" /> : <ChevronUp size={11} className="text-accent-pink" />;
}

export default function Assets() {
  const { data, loading, error, refetch } = useApi<Asset[]>('/api/assets');
  const [search, setSearch] = useState('');
  const [chain, setChain] = useState('All');
  const [category, setCategory] = useState('All');
  const [sortKey, setSortKey] = useState<SortKey>('marketCap');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const filtered = useMemo(() => {
    if (!data) return [];
    let rows = data.filter(a => {
      const matchSearch = a.symbol.toLowerCase().includes(search.toLowerCase()) ||
        a.issuerName.toLowerCase().includes(search.toLowerCase());
      const matchChain = chain === 'All' || a.chain === chain;
      const matchCat = category === 'All' || a.category === category;
      return matchSearch && matchChain && matchCat;
    });

    rows = [...rows].sort((a, b) => {
      const av = a[sortKey] ?? 0;
      const bv = b[sortKey] ?? 0;
      return sortDir === 'desc' ? (bv as number) - (av as number) : (av as number) - (bv as number);
    });

    return rows;
  }, [data, search, chain, category, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  if (loading) return <TableSkeleton rows={10} />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;

  const activeChains = ALL_CHAINS.filter(c => c === 'All' || (data ?? []).some(a => a.chain === c));
  const activeCategories = ALL_CATEGORIES.filter(c => c === 'All' || (data ?? []).some(a => a.category === c));

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Assets"
        subtitle="All tracked on-chain token deployments — sorted by market cap."
      />

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search symbol or issuer…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-bg-border bg-bg-card py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-accent-pink/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-zinc-600">Chain:</span>
          {activeChains.map(c => (
            <button
              key={c}
              onClick={() => setChain(c)}
              className={chain === c ? 'chip-active' : 'chip'}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-zinc-600">Category:</span>
          {activeCategories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={category === c ? 'chip-active' : 'chip'}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <p className="mb-3 text-xs text-zinc-500">
          <span className="num font-semibold text-zinc-300">{filtered.length}</span> tokens
        </p>
        {filtered.length === 0 ? (
          <EmptyState
            title="No tokens match"
            message="No tokens match your search, chain, or category filter."
          />
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-bg-border text-left">
                <th className="th pr-3">#</th>
                <th className="th pr-4">Token</th>
                <th className="th hidden pr-4 sm:table-cell">Chain</th>
                <th className="th hidden pr-4 md:table-cell">Contract</th>
                <th
                  className="th cursor-pointer select-none pr-4 text-right hover:text-zinc-300"
                  onClick={() => handleSort('marketCap')}
                >
                  <span className="inline-flex items-center gap-1">
                    Market Cap
                    <SortIcon active={sortKey === 'marketCap'} dir={sortDir} />
                  </span>
                </th>
                <th className="th hidden pr-4 text-right lg:table-cell">Price</th>
                <th
                  className="th cursor-pointer select-none pr-4 text-right hover:text-zinc-300"
                  onClick={() => handleSort('change24h')}
                >
                  <span className="inline-flex items-center gap-1">
                    24h
                    <SortIcon active={sortKey === 'change24h'} dir={sortDir} />
                  </span>
                </th>
                <th
                  className="th hidden cursor-pointer select-none pr-4 text-right hover:text-zinc-300 md:table-cell"
                  onClick={() => handleSort('change7d')}
                >
                  <span className="inline-flex items-center gap-1">
                    7d
                    <SortIcon active={sortKey === 'change7d'} dir={sortDir} />
                  </span>
                </th>
                <th
                  className="th hidden cursor-pointer select-none pr-4 text-right hover:text-zinc-300 lg:table-cell"
                  onClick={() => handleSort('apy')}
                >
                  <span className="inline-flex items-center gap-1">
                    APY
                    <SortIcon active={sortKey === 'apy'} dir={sortDir} />
                  </span>
                </th>
                <th
                  className="th hidden cursor-pointer select-none text-right hover:text-zinc-300 xl:table-cell"
                  onClick={() => handleSort('holderCount')}
                >
                  <span className="inline-flex items-center gap-1">
                    Holders
                    <SortIcon active={sortKey === 'holderCount'} dir={sortDir} />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((asset, idx) => (
                <tr key={asset.id} className="table-row">
                  <td className="num py-3 pr-3 text-xs text-zinc-500">{idx + 1}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <IssuerLogo
                        src={asset.logoUrl}
                        initials={asset.logo}
                        color={asset.color}
                        name={asset.issuerName}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/assets/${encodeURIComponent(asset.id)}`}
                            className="num font-semibold text-zinc-100 transition-colors hover:text-accent-pink"
                          >
                            {asset.symbol}
                          </Link>
                          <span className="badge hidden sm:inline">{asset.category}</span>
                        </div>
                        <Link
                          to={`/issuers/${asset.issuerId}`}
                          className="text-[11px] text-zinc-500 transition-colors hover:text-accent-pink"
                        >
                          {asset.issuerName}
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="hidden py-3 pr-4 sm:table-cell">
                    <span className="badge text-zinc-300">{asset.chain}</span>
                  </td>
                  <td className="hidden py-3 pr-4 md:table-cell">
                    {explorerUrl(asset.chain, asset.contractAddress) ? (
                      <a
                        href={explorerUrl(asset.chain, asset.contractAddress)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="num inline-flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
                      >
                        {truncateAddress(asset.contractAddress)}
                        <ExternalLink size={10} />
                      </a>
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="num py-3 pr-4 text-right font-semibold text-zinc-100">
                    {formatTvl(asset.marketCap)}
                  </td>
                  <td className="hidden py-3 pr-4 text-right lg:table-cell">
                    {asset.price != null
                      ? <span className="num text-zinc-300">{formatPrice(asset.price)}</span>
                      : <span className="text-zinc-600">—</span>
                    }
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span className={`inline-flex items-center justify-end gap-0.5 text-xs font-semibold ${asset.change24h >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                      {asset.change24h >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {formatPct(asset.change24h)}
                    </span>
                  </td>
                  <td className="hidden py-3 pr-4 text-right md:table-cell">
                    <span className={`text-xs font-semibold ${asset.change7d >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                      {formatPct(asset.change7d)}
                    </span>
                  </td>
                  <td className="hidden py-3 pr-4 text-right lg:table-cell">
                    <span className={asset.apy > 0 ? 'text-xs font-medium text-accent-green' : 'text-xs text-zinc-600'}>
                      {formatApy(asset.apy)}
                    </span>
                  </td>
                  <td className="num hidden py-3 text-right text-xs text-zinc-400 xl:table-cell">
                    {formatNumber(asset.holderCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
}

