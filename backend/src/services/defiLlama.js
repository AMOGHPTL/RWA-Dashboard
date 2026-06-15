import fetch from 'node-fetch';

const BASE = 'https://api.llama.fi';
const COINS = 'https://coins.llama.fi';

const cache = new Map();
const TTL = 5 * 60 * 1000; // 5 minutes

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error(`DeFiLlama fetch failed: ${res.status} ${url}`);
  return res.json();
}

// Fetches /protocols (not /v2/protocols) — includes the mcap field for RWA assets
export async function getAllProtocols() {
  const key = 'all_protocols';
  const existing = cache.get(key);
  if (existing && Date.now() - existing.ts < TTL) return existing.data;

  const data = await fetchJson(`${BASE}/protocols`);
  cache.set(key, { data, ts: Date.now() });
  return data;
}

// Returns every protocol DeFiLlama classifies as category === 'RWA', sorted by mcap desc
export async function getAllRwaProtocols() {
  const key = 'all_rwa_protocols';
  const existing = cache.get(key);
  if (existing && Date.now() - existing.ts < TTL) return existing.data;

  const all = await getAllProtocols();
  const rwa = all
    .filter(p => p.category === 'RWA')
    .sort((a, b) => {
      const am = a.mcap ?? a.tvl ?? 0;
      const bm = b.mcap ?? b.tvl ?? 0;
      return bm - am;
    });

  cache.set(key, { data: rwa, ts: Date.now() });
  return rwa;
}

export async function getProtocol(slug) {
  const key = `protocol_${slug}`;
  const existing = cache.get(key);
  if (existing && Date.now() - existing.ts < TTL) return existing.data;

  try {
    const data = await fetchJson(`${BASE}/protocol/${slug}`);
    cache.set(key, { data, ts: Date.now() });
    return data;
  } catch {
    return null;
  }
}

// Still used for individual issuer detail pages
export async function getProtocolSummary(slug) {
  const protocols = await getAllProtocols();
  const proto = protocols.find(p =>
    p.slug === slug || p.name?.toLowerCase().replace(/\s+/g, '-') === slug
  );
  if (!proto) return null;

  return {
    tvl: proto.mcap ?? proto.tvl ?? 0,
    tvl24hChange: proto.change_1d ?? 0,
    tvl7dChange: proto.change_7d ?? 0,
    tvl30dChange: proto.change_1m ?? 0,
    chainTvls: proto.chainTvls ?? {},
    chains: proto.chains ?? [],
  };
}

export async function getProtocolHistory(slug) {
  const detail = await getProtocol(slug);
  if (!detail) return [];

  const tvl = detail.tvl ?? [];
  const byDate = new Map();
  for (const point of tvl) {
    const date = new Date(point.date * 1000).toISOString().split('T')[0];
    byDate.set(date, point);
  }

  return Array.from(byDate.values()).map(point => ({
    date: new Date(point.date * 1000).toISOString().split('T')[0],
    tvl: Math.round(point.totalLiquidityUSD),
  }));
}

export async function getTokenPrice(chain, address) {
  try {
    const key = `${chain.toLowerCase()}:${address}`;
    const data = await fetchJson(`${COINS}/prices/current/${key}`);
    return data.coins?.[key]?.price ?? null;
  } catch {
    return null;
  }
}

const CHAIN_PREFIX = {
  Ethereum: 'ethereum',
  Polygon: 'polygon',
  Solana: 'solana',
  Base: 'base',
  Arbitrum: 'arbitrum',
  Avalanche: 'avax',
  Tron: 'tron',
};

// Daily price history for a single token, used by the asset detail page.
// Returns [{ date, price }] oldest→newest, or [] when unavailable.
// The coins chart endpoint caps each call at ~365 daily points, so we page
// backwards in 365-day windows to assemble multi-year history.
export async function getPriceChart(chain, address, days = 1825) {
  const prefix = CHAIN_PREFIX[chain];
  if (!prefix || !address || address.length < 10 || address.includes('_')) return [];

  const key = `${prefix}:${address}`;
  const cacheKey = `chart_${key}_${days}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.ts < TTL) return hit.data;

  const WINDOW = 365;
  const now = Math.floor(Date.now() / 1000);
  const byDate = new Map();

  try {
    for (let offset = 0; offset < days; offset += WINDOW) {
      const span = Math.min(WINDOW, days - offset);
      const start = now - (offset + span) * 86400;
      const data = await fetchJson(`${COINS}/chart/${key}?start=${start}&span=${span}&period=1d`);
      const prices = data.coins?.[key]?.prices ?? [];
      if (prices.length === 0) break; // no data this far back → stop paging
      for (const p of prices) {
        const date = new Date(p.timestamp * 1000).toISOString().split('T')[0];
        byDate.set(date, p.price);
      }
    }
  } catch {
    // keep whatever was collected before the failure
  }

  const out = Array.from(byDate.entries())
    .map(([date, price]) => ({ date, price }))
    .sort((a, b) => a.date.localeCompare(b.date));
  cache.set(cacheKey, { data: out, ts: Date.now() });
  return out;
}

export async function getBatchPrices(tokens) {
  const result = new Map();
  const queryable = tokens.filter(t => {
    const prefix = CHAIN_PREFIX[t.chain];
    if (!prefix) return false;
    if (!t.address || t.address.length < 10 || t.address.includes('_')) return false;
    return true;
  });

  if (queryable.length === 0) return result;

  const coinKeys = queryable.map(t => `${CHAIN_PREFIX[t.chain]}:${t.address}`).join(',');
  const cacheKey = `batch_prices_${coinKeys}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.ts < TTL) {
    for (const t of queryable) {
      const key = `${CHAIN_PREFIX[t.chain]}:${t.address}`;
      if (hit.data[key] !== undefined) result.set(t.id, hit.data[key]);
    }
    return result;
  }

  try {
    const data = await fetchJson(`${COINS}/prices/current/${coinKeys}`);
    const coins = data.coins ?? {};
    cache.set(cacheKey, { data: Object.fromEntries(Object.entries(coins).map(([k, v]) => [k, v.price])), ts: Date.now() });
    for (const t of queryable) {
      const key = `${CHAIN_PREFIX[t.chain]}:${t.address}`;
      if (coins[key]?.price != null) result.set(t.id, coins[key].price);
    }
  } catch {
    // return empty map on failure
  }

  return result;
}
