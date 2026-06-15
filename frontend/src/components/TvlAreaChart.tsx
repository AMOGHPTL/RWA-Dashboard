import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { tvlTick, formatTvl, shortDate } from '../utils/format';
import type { TvlPoint } from '../types';

interface Props {
  data: TvlPoint[];
  color?: string;
  height?: number;
  /** Tooltip value formatter (defaults to USD market-cap format). */
  formatValue?: (n: number) => string;
  /** Y-axis tick formatter (defaults to compact USD). */
  formatAxis?: (n: number) => string;
}

function CustomTooltip({ active, payload, label, format }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-bg-border bg-bg-secondary/95 px-3 py-2 text-xs shadow-card-hover backdrop-blur">
      <p className="text-zinc-400">{shortDate(label)}</p>
      <p className="num font-semibold text-zinc-100">{format(payload[0].value)}</p>
    </div>
  );
}

export default function TvlAreaChart({
  data,
  color = '#ec4899',
  height = 220,
  formatValue = formatTvl,
  formatAxis = tvlTick,
}: Props) {
  if (!data.length) return (
    <div className="flex items-center justify-center text-zinc-500 text-sm" style={{ height }}>
      No historical data available
    </div>
  );

  // Show every Nth label to avoid crowding
  const step = Math.max(1, Math.floor(data.length / 6));
  const tickFormatter = (val: string, idx: number) => idx % step === 0 ? shortDate(val) : '';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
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
          tickFormatter={formatAxis}
          tick={{ fill: '#6b7280', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={60}
        />
        <Tooltip content={<CustomTooltip format={formatValue} />} />
        <Area
          type="monotone"
          dataKey="tvl"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${color.replace('#', '')})`}
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: '#ffffff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

