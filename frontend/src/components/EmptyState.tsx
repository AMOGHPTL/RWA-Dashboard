import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  title?: string;
  message?: string;
  icon?: ReactNode;
}

/** Friendly placeholder shown when a filter or search returns no rows. */
export default function EmptyState({
  title = 'No results',
  message = 'Try adjusting your search or filters.',
  icon,
}: Props) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl border border-bg-border bg-bg-hover/60 text-zinc-500">
        {icon ?? <SearchX size={18} />}
      </div>
      <p className="text-sm font-semibold text-zinc-300">{title}</p>
      <p className="max-w-xs text-xs text-zinc-500">{message}</p>
    </div>
  );
}

