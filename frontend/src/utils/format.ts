export function formatTvl(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

export function formatPct(value: number, decimals = 2): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function formatApy(value: number): string {
  if (value === 0) return '—';
  return `${value.toFixed(2)}%`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatPrice(value: number): string {
  if (value >= 1000) return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toExponential(2)}`;
}

const EXPLORERS: Record<string, string> = {
  Ethereum: 'https://etherscan.io/address/',
  Polygon: 'https://polygonscan.com/address/',
  Base: 'https://basescan.org/address/',
  Arbitrum: 'https://arbiscan.io/address/',
  Avalanche: 'https://snowtrace.io/address/',
  Optimism: 'https://optimistic.etherscan.io/address/',
  Solana: 'https://solscan.io/token/',
  Tron: 'https://tronscan.org/#/contract/',
  Stellar: 'https://stellar.expert/explorer/public/asset/',
};

/** Block-explorer address URL for a chain, or null when unknown / no address. */
export function explorerUrl(chain: string, address: string | null | undefined): string | null {
  if (!address) return null;
  const base = EXPLORERS[chain];
  return base ? base + address : null;
}

export function truncateAddress(address: string | null | undefined): string {
  if (!address) return '—';
  if (address.length < 12) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

// Chart tick formatter
export function tvlTick(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  return `$${value}`;
}
