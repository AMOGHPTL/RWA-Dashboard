import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { formatTvl, tvlTick } from '../utils/format';

const COLORS = ['#5b9dff', '#3fd17c', '#bc8cff', '#e3b341', '#ff6b6b', '#56d4dd', '#ffa657', '#79c0ff'];

interface Props {
  data: { chain: string; tvl: number }[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-bg-border bg-bg-secondary/95 px-3 py-2 text-xs shadow-card-hover backdrop-blur">
      <p className="font-semibold text-zinc-100">{label}</p>
      <p className="num text-zinc-400">Mcap: {formatTvl(payload[0].value)}</p>
    </div>
  );
}

export default function ChainBarChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ebebee" horizontal={true} vertical={false} />
        <XAxis
          dataKey="chain"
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
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(236,72,153,0.08)' }} />
        <Bar dataKey="tvl" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

