import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorBanner({ message, onRetry }: Props) {
  return (
    <div className="animate-fade-up flex items-center justify-between gap-4 rounded-xl border border-accent-red/30 bg-accent-red/10 px-4 py-3.5">
      <div className="flex items-center gap-2.5 text-sm text-accent-red">
        <AlertCircle size={16} className="shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-bg-border bg-bg-card px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
        >
          <RefreshCw size={12} />
          Retry
        </button>
      )}
    </div>
  );
}

