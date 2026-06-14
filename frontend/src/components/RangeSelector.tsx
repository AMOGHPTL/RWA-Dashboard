export const RANGES = [
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: null },
] as const;

export type Range = 30 | 90 | null;

interface Props {
  value: Range;
  onChange: (r: Range) => void;
}

export default function RangeSelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-bg-border bg-bg-secondary p-0.5">
      {RANGES.map(({ label, days }) => (
        <button
          key={label}
          onClick={() => onChange(days)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
            value === days
              ? 'bg-accent-blue/15 text-accent-blue'
              : 'text-zinc-500 hover:text-zinc-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

