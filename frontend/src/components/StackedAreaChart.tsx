import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { tvlTick, formatTvl, shortDate } from '../utils/format';

export const CATEGORY_COLORS: Record<string, string> = {
  'Tokenized Treasury': '#5b9dff',
  'Private Credit': '#3fd17c',
  'Real Estate': '#e3b341',
  'Commodity': '#bc8cff',
  'Tokenized Fund': '#ffa657',
  'Tokenized Bond': '#ff6b6b',
  'Tokenized Equity': '#56d4dd',
};

interface Props {
  data: Record<string, number | string>[];
  categories: string[];
  height?: number;
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s: number, p: any) => s + (p.value ?? 0), 0);
  return (
    <div className="min-w-[160px] rounded-lg border border-bg-border bg-bg-secondary/95 px-3 py-2 text-xs shadow-card-hover backdrop-blur">
      <p className="mb-1.5 text-zinc-400">{shortDate(String(label))}</p>
      {[...payload].reverse().map((p: any) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
            <span className="text-zinc-400">{p.dataKey}</span>
          </span>
          <span className="num font-medium text-zinc-100">{formatTvl(p.value)}</span>
        </div>
      ))}
      <div className="mt-1.5 flex items-center justify-between border-t border-bg-border pt-1.5">
        <span className="text-zinc-500">Total</span>
        <span className="font-semibold text-zinc-100">{formatTvl(total)}</span>
      </div>
    </div>
  );
}

function CustomLegend({ payload }: any) {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
      {[...(payload ?? [])].reverse().map((entry: any) => (
        <li key={entry.value} className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

export default function StackedAreaChart({ data, categories, height = 280 }: Props) {
  if (!data.length) return (
    <div className="flex items-center justify-center text-zinc-500 text-sm" style={{ height }}>
      No historical data available
    </div>
  );

  const step = Math.max(1, Math.floor(data.length / 6));
  const tickFormatter = (val: string, idx: number) => idx % step === 0 ? shortDate(val) : '';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          {categories.map(cat => {
            const color = CATEGORY_COLORS[cat] ?? '#58a6ff';
            const id = `grad-cat-${cat.replace(/\s+/g, '-')}`;
            return (
              <linearGradient key={cat} id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            );
          })}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#ebebee" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={tickFormatter}
          tick={{ fill: '#6b7280', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={tvlTick}
          tick={{ fill: '#6b7280', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={60}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
        {categories.map(cat => {
          const color = CATEGORY_COLORS[cat] ?? '#58a6ff';
          return (
            <Area
              key={cat}
              type="monotone"
              dataKey={cat}
              stackId="1"
              stroke={color}
              strokeWidth={1.5}
              fill={`url(#grad-cat-${cat.replace(/\s+/g, '-')})`}
              dot={false}
              activeDot={{ r: 3, fill: color, stroke: '#ffffff', strokeWidth: 2 }}
            />
          );
        })}
      </AreaChart>
    </ResponsiveContainer>
  );
}

