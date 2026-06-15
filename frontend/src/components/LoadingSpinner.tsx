export default function LoadingSpinner({ text = 'Loading…' }: { text?: string }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-zinc-500">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-full border-2 border-bg-border" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-accent-pink" />
      </div>
      <p className="text-sm">{text}</p>
    </div>
  );
}

