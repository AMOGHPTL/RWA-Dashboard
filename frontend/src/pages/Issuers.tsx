import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import PageHeader from '../components/PageHeader';
import IssuerTable from '../components/IssuerTable';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeleton';
import type { Issuer } from '../types';

const CATEGORIES = ['All', 'Tokenized Treasury', 'Private Credit', 'Real Estate', 'Commodity', 'Tokenized Fund', 'Tokenized Bond', 'Tokenized Equity'];

export default function Issuers() {
  const { data, loading, error, refetch } = useApi<Issuer[]>('/api/issuers');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter(i => {
      const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === 'All' || i.category === category;
      return matchSearch && matchCat;
    });
  }, [data, search, category]);

  if (loading) return <TableSkeleton rows={10} />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Issuers"
        subtitle="All RWA issuers tracked by DeFiLlama, sorted by on-chain market cap."
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search issuers…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="rounded-lg border border-bg-border bg-bg-card py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-accent-blue/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={category === cat ? 'chip-active' : 'chip'}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <p className="mb-3 text-xs text-zinc-500">
          <span className="num font-semibold text-zinc-300">{filtered.length}</span> issuers
        </p>
        {filtered.length === 0 ? (
          <EmptyState
            title="No issuers match"
            message="No issuers match your search or category filter."
          />
        ) : (
          <IssuerTable issuers={filtered} />
        )}
      </div>
    </div>
  );
}

