import { TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  change?: number;
  sub?: string;
}

export default function StatCard({ label, value, change, sub }: Props) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="card card-hover">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="num text-2xl font-bold tracking-tight text-white">{value}</p>

      <div className="mt-2 flex items-center gap-2">
        {change !== undefined && (
          <span
            className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
              isPositive
                ? 'bg-accent-green/10 text-accent-green'
                : 'bg-accent-red/10 text-accent-red'
            }`}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? '+' : ''}
            {change.toFixed(2)}%
          </span>
        )}
        {sub && <span className="text-xs text-zinc-500">{sub}</span>}
      </div>
    </div>
  );
}
