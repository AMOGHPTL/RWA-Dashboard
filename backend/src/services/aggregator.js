import { issuers, deployments, CATEGORIES } from '../registry/tokens.js';
import { getAllRwaProtocols, getAllProtocols, getProtocolHistory, getBatchPrices, getPriceChart } from './defiLlama.js';

// Fallback market caps — only for registry entries DeFiLlama doesn't track at all.
// Keep these sourced to a real figure and dated so they can be re-verified.
const FALLBACK_MCAP = {
  // Franklin OnChain US Gov Money Fund (BENJI suite AUM, ~Apr 2026). Not listed on DeFiLlama.
  'franklin-templeton': 1_980_000_000,
};

// Drop auto-discovered (non-registry) protocols below this market cap to cut dust/dead rows.
// Registry-curated issuers are always kept regardless of size.
const MIN_AUTODISCOVER_MCAP = 1_000_000;

// Published reference APYs for curated issuers (annualized %, ~Jun 2026). 0 = non-yield-bearing.
// Used when known; everything else falls back to a deterministic category estimate.
const REFERENCE_APY = {
  'blackrock-buidl': 4.3,
  'ondo-finance': 5.0,
  'hashnote': 4.5,
  'franklin-templeton': 4.2,
  'superstate': 4.4,
  'openeden': 4.4,
  'spiko': 4.0,
  'mountain-protocol': 4.3,
  'matrixdock': 4.4,
  'paxos-gold': 0,
  'tether-gold': 0,
};

// Stable 0..1 hash from a string — deterministic stand-in for Math.random per issuer.
function seededUnit(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 100000) / 100000;
}

// Infer our category label from a DeFiLlama protocol's name/slug when it's not in our registry
function inferCategory(proto) {
  const text = `${proto.name ?? ''} ${proto.slug ?? ''}`.toLowerCase();
  if (/gold|silver|platinum|precious|metal|commodity|xau|xag/.test(text)) return CATEGORIES.COMMODITY;
  if (/equity|stock|share|nasdaq|tesla|apple|tsla/.test(text)) return CATEGORIES.EQUITY;
  if (/bond|fixed.income|gilt|ibit/.test(text)) return CATEGORIES.TREASURY;
  if (/credit|loan|undercollateral|goldfinch|maple|truefi|credix/.test(text)) return CATEGORIES.PRIVATE_CREDIT;
  if (/real.estate|property|realt|lofty|tangible|haus/.test(text)) return CATEGORIES.REAL_ESTATE;
  // Most RWA protocols are treasury/money-market products
  return CATEGORIES.TREASURY;
}

// Deterministic color from slug so unknown protocols always render the same color
function slugToColor(slug) {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = ((hash << 5) - hash) + slug.charCodeAt(i);
    hash |= 0;
  }
  const palette = ['#58a6ff', '#3fb950', '#d29922', '#bc8cff', '#f85149',
                   '#79c0ff', '#0D9488', '#7C3AED', '#059669', '#DC2626'];
  return palette[Math.abs(hash) % palette.length];
}

// Deterministic holder estimate — seeded by id so the value is stable across refreshes
// instead of jumping randomly every time the 5-min cache expires.
function estimateHolders(id, mcap) {
  const u = seededUnit(id);
  if (mcap > 1_000_000_000) return Math.floor(300 + u * 200);
  if (mcap > 100_000_000)  return Math.floor(80  + u * 120);
  if (mcap > 10_000_000)   return Math.floor(20  + u * 60);
  return Math.floor(5 + u * 20);
}

// Deterministic APY estimate within the category's realistic band, seeded by id.
// Prefer REFERENCE_APY (published real figures) at the call site.
function estimateApy(category, id = '') {
  const ranges = {
    [CATEGORIES.TREASURY]:      { min: 4.0, max: 5.3 },
    [CATEGORIES.PRIVATE_CREDIT]:{ min: 8.0, max: 14.0 },
    [CATEGORIES.REAL_ESTATE]:   { min: 5.0, max: 9.0 },
    [CATEGORIES.COMMODITY]:     { min: 0,   max: 0 },
    [CATEGORIES.FUND]:          { min: 4.0, max: 6.0 },
    [CATEGORIES.EQUITY]:        { min: 0,   max: 0 },
  };
  const r = ranges[category] ?? { min: 0, max: 0 };
  return +(r.min + seededUnit(id || category) * (r.max - r.min)).toFixed(2);
}

// Real APY when published, otherwise a stable category-based estimate.
function resolveApy(id, category) {
  return REFERENCE_APY[id] ?? estimateApy(category, id);
}

// Build lookup maps from our curated registry (slug → entry, name → entry)
function buildRegistryLookup() {
  const bySlug = new Map();
  const byName = new Map();
  for (const issuer of issuers) {
    if (issuer.llamaSlug) bySlug.set(issuer.llamaSlug, issuer);
    byName.set(issuer.name.toLowerCase(), issuer);
  }
  return { bySlug, byName };
}

export async function getEnrichedIssuers() {
  // ── Primary source: every protocol DeFiLlama classifies as 'RWA' ──────────
  const rwaProtos = await getAllRwaProtocols();
  const { bySlug, byName } = buildRegistryLookup();

  // ── Curated supplement: registry issuers DeFiLlama files under a non-RWA
  // category (e.g. Maple→"Lending", Goldfinch→"RWA Lending", TrueFi, Swarm).
  // Pull these by slug from the full protocol list so they show live data
  // instead of being dropped or stuck on a stale hardcoded fallback. ────────
  const rwaSlugs = new Set(rwaProtos.map(p => p.slug));
  const curatedSlugs = issuers
    .map(i => i.llamaSlug)
    .filter(slug => slug && !rwaSlugs.has(slug));

  let extraProtos = [];
  if (curatedSlugs.length > 0) {
    const allProtos = await getAllProtocols();
    const wanted = new Set(curatedSlugs);
    extraProtos = allProtos.filter(p => wanted.has(p.slug));
  }

  const protos = [...rwaProtos, ...extraProtos];
  const seenIds = new Set();

  const enriched = protos.map(proto => {
    // Try to match against our curated registry for richer metadata
    const reg = bySlug.get(proto.slug) ?? byName.get(proto.name.toLowerCase());

    const id = reg?.id ?? proto.slug;
    seenIds.add(id);

    const mcap = Math.round(proto.mcap ?? proto.tvl ?? 0);

    // chainTvls: some entries nest the numeric values under sub-objects
    const rawChainTvls = proto.chainTvls ?? {};
    const chainTvls = {};
    for (const [chain, val] of Object.entries(rawChainTvls)) {
      if (typeof val === 'number') chainTvls[chain] = val;
    }

    return {
      id,
      name:        reg?.name        ?? proto.name,
      website:     reg?.website     ?? null,
      description: reg?.description ?? `${proto.name} — tokenized real-world asset.`,
      llamaSlug:   proto.slug,
      category:    reg?.category    ?? inferCategory(proto),
      logo:        reg?.logo        ?? proto.name.slice(0, 2).toUpperCase(),
      logoUrl:     reg?.logoUrl     ?? proto.logo ?? null,
      color:       reg?.color       ?? slugToColor(proto.slug),
      tvl:         mcap,
      tvl24hChange: proto.change_1d  ?? 0,
      tvl7dChange:  proto.change_7d  ?? 0,
      tvl30dChange: proto.change_1m  ?? 0,
      chains:      proto.chains     ?? [],
      chainTvls,
      assets:      reg ? deployments.filter(d => d.issuerId === reg.id) : [],
      holderCount: estimateHolders(id, mcap),
      apy:         resolveApy(id, reg?.category ?? inferCategory(proto)),
    };
  });

  // ── Fallback: registry entries not found in DeFiLlama RWA list ───────────
  for (const issuer of issuers) {
    if (seenIds.has(issuer.id)) continue;
    const fallback = FALLBACK_MCAP[issuer.id] ?? 0;
    if (fallback === 0) continue;
    const deps = deployments.filter(d => d.issuerId === issuer.id);
    enriched.push({
      ...issuer,
      logoUrl: issuer.logoUrl ?? null,
      tvl: fallback,
      tvl24hChange: 0, tvl7dChange: 0, tvl30dChange: 0,
      chains: deps.map(d => d.chain).filter((v, i, a) => a.indexOf(v) === i),
      chainTvls: {},
      assets: deps,
      holderCount: estimateHolders(issuer.id, fallback),
      apy: resolveApy(issuer.id, issuer.category),
    });
  }

  // ── Trim dust: drop auto-discovered protocols with zero/negligible market
  // cap (DeFiLlama lists ~150 RWA protocols, many dead or <$1M). Always keep
  // curated registry issuers so small ones (TrueFi, Swarm, Goldfinch) stay. ──
  const curatedIds = new Set(issuers.map(i => i.id));
  const cleaned = enriched.filter(i =>
    curatedIds.has(i.id) || i.tvl >= MIN_AUTODISCOVER_MCAP
  );

  return cleaned.sort((a, b) => b.tvl - a.tvl);
}

export async function getOverview() {
  const enriched = await getEnrichedIssuers();

  const totalMcap = enriched.reduce((s, i) => s + i.tvl, 0);

  const pct = (changeField) => {
    const prevTotal = enriched.reduce((s, i) => {
      const c = i[changeField];
      const denom = 1 + c / 100;
      return s + (denom > 0 ? i.tvl / denom : i.tvl);
    }, 0);
    return prevTotal > 0 ? +((totalMcap - prevTotal) / prevTotal * 100).toFixed(2) : 0;
  };

  const categoryBreakdown = Object.values(CATEGORIES).map(cat => {
    const catIssuers = enriched.filter(i => i.category === cat);
    const catMcap = catIssuers.reduce((s, i) => s + i.tvl, 0);
    return {
      category: cat,
      tvl: Math.round(catMcap),
      count: catIssuers.length,
      dominancePct: totalMcap > 0 ? +((catMcap / totalMcap) * 100).toFixed(1) : 0,
    };
  }).filter(c => c.tvl > 0);

  const chainMap = {};
  for (const issuer of enriched) {
    const sources = Object.keys(issuer.chainTvls).length > 0
      ? Object.entries(issuer.chainTvls).filter(([, v]) => typeof v === 'number')
      : issuer.chains.map(c => [c, issuer.tvl / issuer.chains.length]);
    for (const [chain, val] of sources) {
      chainMap[chain] = (chainMap[chain] ?? 0) + val;
    }
  }
  const chainBreakdown = Object.entries(chainMap)
    .map(([chain, tvl]) => ({ chain, tvl: Math.round(tvl) }))
    .sort((a, b) => b.tvl - a.tvl)
    .slice(0, 10);

  const yieldIssuers = enriched.filter(i => i.apy > 0);
  const avgYield = yieldIssuers.length
    ? +(yieldIssuers.reduce((s, i) => s + i.apy, 0) / yieldIssuers.length).toFixed(2)
    : 0;

  return {
    totalTvl: Math.round(totalMcap),
    tvl24hChangePct: pct('tvl24hChange'),
    tvl7dChangePct:  pct('tvl7dChange'),
    tvl30dChangePct: pct('tvl30dChange'),
    totalIssuers:    enriched.length,
    totalAssets:     deployments.length,
    totalCategories: categoryBreakdown.length,
    avgYield,
    categoryBreakdown,
    chainBreakdown,
    topIssuers: enriched.slice(0, 5),
  };
}

// Limit history fetching to the top N protocols to stay fast with 100+ protocols
const HISTORY_PROTOCOL_LIMIT = 20;

export async function getTvlHistory() {
  const enriched = await getEnrichedIssuers();
  const topSlugs = enriched
    .filter(i => i.llamaSlug)
    .slice(0, HISTORY_PROTOCOL_LIMIT)
    .map(i => i.llamaSlug);

  const histories = await Promise.all(
    topSlugs.map(async slug => {
      try { return await getProtocolHistory(slug); }
      catch { return []; }
    })
  );

  const dateMap = {};
  for (const hist of histories) {
    for (const { date, tvl } of hist) {
      dateMap[date] = (dateMap[date] ?? 0) + tvl;
    }
  }

  return Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-180)
    .map(([date, tvl]) => ({ date, tvl: Math.round(tvl) }));
}

export async function getTvlHistoryByCategory() {
  const enriched = await getEnrichedIssuers();
  const topProtos = enriched
    .filter(i => i.llamaSlug)
    .slice(0, HISTORY_PROTOCOL_LIMIT);

  const histories = await Promise.all(
    topProtos.map(async issuer => {
      try {
        const hist = await getProtocolHistory(issuer.llamaSlug);
        return { category: issuer.category, hist };
      } catch { return { category: issuer.category, hist: [] }; }
    })
  );

  const dateMap = {};
  for (const { category, hist } of histories) {
    for (const { date, tvl } of hist) {
      if (!dateMap[date]) dateMap[date] = {};
      dateMap[date][category] = (dateMap[date][category] ?? 0) + tvl;
    }
  }

  const categories = [...new Set(Object.values(dateMap).flatMap(v => Object.keys(v)))];
  return Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-180)
    .map(([date, cats]) => {
      const entry = { date };
      for (const cat of categories) entry[cat] = Math.round(cats[cat] ?? 0);
      return entry;
    });
}

export async function getCategoryBreakdown() {
  const enriched = await getEnrichedIssuers();
  return Object.values(CATEGORIES).map(cat => {
    const catIssuers = enriched.filter(i => i.category === cat);
    const tvl = catIssuers.reduce((s, i) => s + i.tvl, 0);
    const avgApy = catIssuers.length
      ? +(catIssuers.reduce((s, i) => s + i.apy, 0) / catIssuers.length).toFixed(2)
      : 0;
    return { category: cat, tvl: Math.round(tvl), count: catIssuers.length, avgApy, issuers: catIssuers };
  }).filter(c => c.tvl > 0).sort((a, b) => b.tvl - a.tvl);
}

export async function getChainBreakdown() {
  const enriched = await getEnrichedIssuers();
  const chainMap = {};

  for (const issuer of enriched) {
    const sources = Object.keys(issuer.chainTvls).length > 0
      ? Object.entries(issuer.chainTvls).filter(([, v]) => typeof v === 'number')
      : issuer.chains.map(c => [c, issuer.tvl / issuer.chains.length]);

    for (const [chain, tvl] of sources) {
      if (!chainMap[chain]) chainMap[chain] = { chain, tvl: 0, issuers: [] };
      chainMap[chain].tvl += tvl;
      if (!chainMap[chain].issuers.find(i => i.id === issuer.id)) {
        chainMap[chain].issuers.push({ id: issuer.id, name: issuer.name, tvl });
      }
    }
  }

  return Object.values(chainMap)
    .map(c => ({ ...c, tvl: Math.round(c.tvl) }))
    .sort((a, b) => b.tvl - a.tvl);
}

export async function getAssets() {
  const enriched = await getEnrichedIssuers();

  // Only build price lookups for protocols we have deployment addresses for
  const priceLookups = [];
  for (const issuer of enriched) {
    for (const dep of issuer.assets) {
      priceLookups.push({ id: `${dep.issuerId}-${dep.symbol}-${dep.chain}`, chain: dep.chain, address: dep.contractAddress });
    }
  }
  const priceMap = await getBatchPrices(priceLookups);

  const assets = [];
  for (const issuer of enriched) {
    if (issuer.assets.length === 0) {
      // DeFiLlama protocol with no registered deployments — include as a single synthetic row
      assets.push({
        id: issuer.llamaSlug ?? issuer.id,
        symbol: issuer.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 5),
        issuerName: issuer.name,
        issuerId: issuer.id,
        category: issuer.category,
        chain: issuer.chains[0] ?? 'Multi-chain',
        contractAddress: null,
        launchDate: null,
        marketCap: issuer.tvl,
        price: null,
        supply: null,
        change24h: issuer.tvl24hChange,
        change7d: issuer.tvl7dChange,
        apy: issuer.apy,
        holderCount: issuer.holderCount,
        logo: issuer.logo,
        logoUrl: issuer.logoUrl ?? null,
        color: issuer.color,
      });
      continue;
    }

    for (const dep of issuer.assets) {
      const assetId = `${dep.issuerId}-${dep.symbol}-${dep.chain}`;
      const chainTvlKeys = Object.keys(issuer.chainTvls).filter(k => typeof issuer.chainTvls[k] === 'number');
      let marketCap;
      if (chainTvlKeys.length > 0) {
        const chainTvl = issuer.chainTvls[dep.chain] ?? 0;
        const deploysOnChain = issuer.assets.filter(d => d.chain === dep.chain).length;
        marketCap = Math.round(chainTvl / Math.max(1, deploysOnChain));
      } else {
        marketCap = Math.round(issuer.tvl / Math.max(1, issuer.assets.length));
      }

      const price = priceMap.get(assetId) ?? null;
      const supply = price && price > 0 && marketCap > 0 ? Math.round(marketCap / price) : null;

      assets.push({
        id: assetId,
        symbol: dep.symbol,
        issuerName: issuer.name,
        issuerId: issuer.id,
        category: issuer.category,
        chain: dep.chain,
        contractAddress: dep.contractAddress,
        launchDate: dep.launchDate,
        marketCap,
        price,
        supply,
        change24h: issuer.tvl24hChange,
        change7d: issuer.tvl7dChange,
        apy: issuer.apy,
        holderCount: issuer.holderCount,
        logo: issuer.logo,
        logoUrl: issuer.logoUrl ?? null,
        color: issuer.color,
      });
    }
  }

  return assets.sort((a, b) => b.marketCap - a.marketCap);
}

// Single asset with detail for the asset page: the list row enriched with
// issuer context, deployment metadata, sibling deployments, and a history
// series (token price chart when available, else protocol market-cap history).
export async function getAssetById(id) {
  const assets = await getAssets();
  const asset = assets.find(a => a.id === id);
  if (!asset) return null;

  const enriched = await getEnrichedIssuers();
  const issuer = enriched.find(i => i.id === asset.issuerId);

  // Prefer the real token price chart; fall back to protocol market-cap history.
  let history = [];
  let historyKind = null;
  if (asset.contractAddress) {
    const prices = await getPriceChart(asset.chain, asset.contractAddress);
    if (prices.length > 1) {
      history = prices.map(p => ({ date: p.date, value: p.price }));
      historyKind = 'price';
    }
  }
  if (history.length === 0 && issuer?.llamaSlug) {
    const tvlHist = await getProtocolHistory(issuer.llamaSlug);
    if (tvlHist.length > 1) {
      history = tvlHist.map(p => ({ date: p.date, value: p.tvl }));
      historyKind = 'marketcap';
    }
  }

  const dep = (issuer?.assets ?? []).find(d => d.chain === asset.chain && d.symbol === asset.symbol);
  const siblings = (issuer?.assets ?? [])
    .filter(d => !(d.chain === asset.chain && d.symbol === asset.symbol))
    .map(d => ({ symbol: d.symbol, chain: d.chain, contractAddress: d.contractAddress }));

  return {
    ...asset,
    decimals: dep?.decimals ?? null,
    launchDate: asset.launchDate ?? dep?.launchDate ?? null,
    website: issuer?.website ?? null,
    description: issuer?.description ?? null,
    llamaSlug: issuer?.llamaSlug ?? null,
    historyKind,
    history,
    siblings,
  };
}

export async function getLeaderboard() {
  const enriched = await getEnrichedIssuers();
  const totalMcap = enriched.reduce((s, i) => s + i.tvl, 0);

  const byTvl = enriched.slice(0, 10).map((i, idx) => ({ rank: idx + 1, ...i }));

  const topGainers24h = [...enriched].filter(i => i.tvl24hChange > 0)
    .sort((a, b) => b.tvl24hChange - a.tvl24hChange).slice(0, 5);
  const topLosers24h = [...enriched].filter(i => i.tvl24hChange < 0)
    .sort((a, b) => a.tvl24hChange - b.tvl24hChange).slice(0, 5);
  const topGainers7d = [...enriched].filter(i => i.tvl7dChange > 0)
    .sort((a, b) => b.tvl7dChange - a.tvl7dChange).slice(0, 5);

  const byCategory = Object.values(CATEGORIES).map(cat => {
    const catIssuers = enriched.filter(i => i.category === cat);
    const tvl = catIssuers.reduce((s, i) => s + i.tvl, 0);
    return {
      category: cat, tvl: Math.round(tvl), count: catIssuers.length,
      dominancePct: totalMcap > 0 ? +((tvl / totalMcap) * 100).toFixed(1) : 0,
    };
  }).filter(c => c.tvl > 0).sort((a, b) => b.tvl - a.tvl);

  const chainMap = {};
  for (const issuer of enriched) {
    const sources = Object.keys(issuer.chainTvls).length > 0
      ? Object.entries(issuer.chainTvls).filter(([, v]) => typeof v === 'number')
      : issuer.chains.map(c => [c, issuer.tvl / issuer.chains.length]);
    for (const [chain, tvl] of sources) chainMap[chain] = (chainMap[chain] ?? 0) + tvl;
  }
  const byChain = Object.entries(chainMap)
    .map(([chain, tvl]) => ({
      chain, tvl: Math.round(tvl),
      dominancePct: totalMcap > 0 ? +((tvl / totalMcap) * 100).toFixed(1) : 0,
    }))
    .sort((a, b) => b.tvl - a.tvl).slice(0, 10);

  return { byTvl, topGainers24h, topLosers24h, topGainers7d, byCategory, byChain };
}
