import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatTvl, formatPct, formatApy, formatNumber } from '../utils/format';
import type { Issuer } from '../types';

interface Props {
  issuers: Issuer[];
  showRank?: boolean;
}

export default function IssuerTable({ issuers, showRank = true }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-bg-border text-left">
            {showRank && <th className="th pr-3">#</th>}
            <th className="th pr-4">Issuer</th>
            <th className="th pr-4 text-right">Mcap</th>
            <th className="th pr-4 text-right">24h</th>
            <th className="th hidden pr-4 text-right md:table-cell">7d</th>
            <th className="th hidden pr-4 sm:table-cell">Category</th>
            <th className="th hidden pr-4 text-right lg:table-cell">Holders</th>
            <th className="th hidden text-right lg:table-cell">APY</th>
          </tr>
        </thead>
        <tbody>
          {issuers.map((issuer, idx) => (
            <tr key={issuer.id} className="table-row">
              {showRank && (
                <td className="num py-3 pr-3 text-xs text-zinc-500">{idx + 1}</td>
              )}
              <td className="py-3 pr-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white shadow-card"
                    style={{ background: issuer.color }}
                  >
                    {issuer.logo}
                  </div>
                  <div>
                    <Link
                      to={`/issuers/${issuer.id}`}
                      className="font-semibold text-white transition-colors hover:text-accent-blue"
                    >
                      {issuer.name}
                    </Link>
                    <p className="text-[11px] text-zinc-500">
                      {issuer.chains.slice(0, 3).join(' · ')}
                      {issuer.chains.length > 3 ? ` +${issuer.chains.length - 3}` : ''}
                    </p>
                  </div>
                </div>
              </td>
              <td className="num py-3 pr-4 text-right font-semibold text-white">
                {formatTvl(issuer.tvl)}
              </td>
              <td className="py-3 pr-4 text-right">
                <span
                  className={`inline-flex items-center justify-end gap-0.5 text-xs font-semibold ${
                    issuer.tvl24hChange >= 0 ? 'text-accent-green' : 'text-accent-red'
                  }`}
                >
                  {issuer.tvl24hChange >= 0
                    ? <TrendingUp size={11} />
                    : <TrendingDown size={11} />}
                  {formatPct(issuer.tvl24hChange)}
                </span>
              </td>
              <td className="hidden py-3 pr-4 text-right md:table-cell">
                <span
                  className={`text-xs font-semibold ${
                    issuer.tvl7dChange >= 0 ? 'text-accent-green' : 'text-accent-red'
                  }`}
                >
                  {formatPct(issuer.tvl7dChange)}
                </span>
              </td>
              <td className="hidden py-3 pr-4 sm:table-cell">
                <span className="badge">{issuer.category}</span>
              </td>
              <td className="num hidden py-3 pr-4 text-right text-xs text-zinc-400 lg:table-cell">
                {formatNumber(issuer.holderCount)}
              </td>
              <td className="hidden py-3 text-right text-xs lg:table-cell">
                <span className={issuer.apy > 0 ? 'font-medium text-accent-green' : 'text-zinc-500'}>
                  {formatApy(issuer.apy)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
