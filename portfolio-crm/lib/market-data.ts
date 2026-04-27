export interface MarketItem {
  symbol: string;
  price: number;
  pct_change: number;
  bid?: number;
  ask?: number;
  volume?: number;
}

interface RawItem {
  symbol: string;
  c: number;
  pct_change: number;
  px_bid?: number;
  px_ask?: number;
  v?: number;
}

interface CacheStore {
  data: Map<string, MarketItem>;
  lastFetch: number;
}

const ENDPOINTS = [
  "https://data912.com/live/arg_bonds",
  "https://data912.com/live/arg_notes",
  "https://data912.com/live/arg_cedears",
  "https://data912.com/live/arg_corp",
] as const;

const CACHE_TTL = 20_000; // 20 seconds

const cache: CacheStore = {
  data: new Map(),
  lastFetch: 0,
};

function normalize(raw: RawItem): MarketItem {
  return {
    symbol: raw.symbol?.toUpperCase(),
    price: raw.c ?? 0,
    pct_change: raw.pct_change ?? 0,
    bid: raw.px_bid,
    ask: raw.px_ask,
    volume: raw.v,
  };
}

async function fetchEndpoint(url: string): Promise<MarketItem[]> {
  try {
    const res = await fetch(url, {
      next: { revalidate: 20 },
    });
    if (!res.ok) return [];
    const json: RawItem[] = await res.json();
    return Array.isArray(json) ? json.map(normalize) : [];
  } catch {
    return [];
  }
}

export async function getMarketData(): Promise<Map<string, MarketItem>> {
  const now = Date.now();

  if (cache.data.size > 0 && now - cache.lastFetch < CACHE_TTL) {
    return cache.data;
  }

  const results = await Promise.allSettled(ENDPOINTS.map(fetchEndpoint));

  const freshMap = new Map<string, MarketItem>();

  for (const result of results) {
    if (result.status === "fulfilled") {
      for (const item of result.value) {
        if (item.symbol) {
          freshMap.set(item.symbol.toUpperCase(), item);
        }
      }
    }
  }

  if (freshMap.size > 0) {
    cache.data = freshMap;
    cache.lastFetch = now;
  }

  return cache.data;
}

export async function getPrice(symbol: string): Promise<number | null> {
  const data = await getMarketData();
  const item = data.get(symbol.toUpperCase());
  return item ? item.price : null;
}

export async function getPriceWithFallback(
  symbol: string,
  fallback = 0
): Promise<number> {
  const price = await getPrice(symbol);
  return price ?? fallback;
}

export function getCacheStatus(): { size: number; age: number } {
  return {
    size: cache.data.size,
    age: Date.now() - cache.lastFetch,
  };
}
