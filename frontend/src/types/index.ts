export interface Deployment {
  issuerId: string;
  chain: string;
  symbol: string;
  contractAddress: string;
  decimals: number;
  launchDate: string;
}

export interface Issuer {
  id: string;
  name: string;
  website: string;
  description: string;
  llamaSlug: string | null;
  category: string;
  logo: string;
  logoUrl?: string | null;
  color: string;
  tvl: number;
  tvl24hChange: number;
  tvl7dChange: number;
  tvl30dChange: number;
  chains: string[];
  chainTvls: Record<string, number>;
  assets: Deployment[];
  holderCount: number;
  apy: number;
  history?: TvlPoint[];
}

export interface TvlPoint {
  date: string;
  tvl: number;
}

export interface CategoryHistoryPoint {
  date: string;
  [category: string]: number | string;
}

export interface CategoryData {
  category: string;
  tvl: number;
  count: number;
  avgApy: number;
  dominancePct?: number;
  issuers: Issuer[];
}

export interface ChainData {
  chain: string;
  tvl: number;
  issuers: { id: string; name: string; tvl: number }[];
}

export interface Overview {
  totalTvl: number;
  tvl24hChangePct: number;
  tvl7dChangePct: number;
  tvl30dChangePct: number;
  totalIssuers: number;
  totalAssets: number;
  totalCategories: number;
  avgYield: number;
  categoryBreakdown: { category: string; tvl: number; count: number; dominancePct: number }[];
  chainBreakdown: { chain: string; tvl: number }[];
  topIssuers: Issuer[];
}

export interface Asset {
  id: string;
  symbol: string;
  issuerName: string;
  issuerId: string;
  category: string;
  chain: string;
  contractAddress: string;
  launchDate: string;
  marketCap: number;
  price: number | null;
  supply: number | null;
  change24h: number;
  change7d: number;
  apy: number;
  holderCount: number;
  logo: string;
  logoUrl?: string | null;
  color: string;
}

export interface AssetHistoryPoint {
  date: string;
  value: number;
}

export interface AssetDetail extends Asset {
  decimals: number | null;
  website: string | null;
  description: string | null;
  llamaSlug: string | null;
  historyKind: 'price' | 'marketcap' | null;
  history: AssetHistoryPoint[];
  siblings: { symbol: string; chain: string; contractAddress: string }[];
}

export interface LeaderboardData {
  byTvl: (Issuer & { rank: number })[];
  topGainers24h: Issuer[];
  topLosers24h: Issuer[];
  topGainers7d: Issuer[];
  byCategory: { category: string; tvl: number; count: number; dominancePct: number }[];
  byChain: { chain: string; tvl: number; dominancePct: number }[];
}
