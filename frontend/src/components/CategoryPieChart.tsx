import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatTvl } from '../utils/format';

const COLORS = ['#5b9dff', '#3fd17c', '#bc8cff', '#e3b341', '#ff6b6b', '#56d4dd'];

interface Props {
  data: { category: string; tvl: number }[];
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-bg-border bg-bg-secondary/95 px-3 py-2 text-xs shadow-card-hover backdrop-blur">
      <p className="font-semibold text-zinc-100">{payload[0].name}</p>
      <p className="num text-zinc-400">{formatTvl(payload[0].value)}</p>
    </div>
  );
}

function CustomLegend({ payload }: any) {
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
      {payload.map((entry: any) => (
        <li key={entry.value} className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

export default function CategoryPieChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="tvl"
          nameKey="category"
          cx="50%"
          cy="45%"
          innerRadius={62}
          outerRadius={95}
          paddingAngle={3}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="#ffffff" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

