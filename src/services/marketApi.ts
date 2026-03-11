import { MarketAsset as Asset } from '../types';

const FINNHUB_API_KEY = import.meta.env.VITE_FINNHUB_API_KEY?.trim();

const CACHE_TTL = 60000; // 60 seconds (CoinGecko rate limits are stricter)
const cryptoCache: { data: any[], timestamp: number } = { data: [], timestamp: 0 };
const stockCache = new Map<string, { data: any, timestamp: number }>();
const singleCryptoCache = new Map<string, { data: any, timestamp: number }>();
const notFoundCache = new Map<string, number>(); // Cache 404s to avoid spamming
const searchCache = new Map<string, { data: Asset[], timestamp: number }>();
const newsCache = new Map<string, { data: any[], timestamp: number }>();

function mapCrypto(coin: any, applyJitter = true): Asset {
  const basePrice = parseFloat(coin.current_price || 0);
  const jitter = applyJitter ? basePrice * (Math.random() * 0.0002 - 0.0001) : 0;
  return {
    id: coin.id,
    symbol: coin.symbol.toUpperCase(),
    name: coin.name,
    type: 'crypto',
    price: basePrice + jitter,
    change24h: parseFloat(coin.price_change_24h || 0),
    changePercent: parseFloat(coin.price_change_percentage_24h || 0),
    volume: parseFloat(coin.total_volume || 0),
    marketCap: parseFloat(coin.market_cap || 0),
    lastUpdated: new Date().toISOString()
  };
}

function mapStock(data: any, symbol: string, applyJitter = true): Asset {
  const basePrice = data.c || 0;
  const jitter = applyJitter ? basePrice * (Math.random() * 0.0002 - 0.0001) : 0;
  return {
    id: symbol.toLowerCase(),
    symbol: symbol.toUpperCase(),
    name: symbol.toUpperCase(),
    type: 'stock',
    price: basePrice + jitter,
    change24h: data.d || 0,
    changePercent: data.dp || 0,
    volume: 0, // Finnhub basic quote doesn't reliably give 24h volume
    marketCap: 0,
    lastUpdated: new Date().toISOString()
  };
}

function applyJitterToAsset(asset: Asset): Asset {
  const jitter = asset.price * (Math.random() * 0.0002 - 0.0001);
  return { ...asset, price: asset.price + jitter, lastUpdated: new Date().toISOString() };
}

export async function getCryptoAssets(limit = 50): Promise<Asset[]> {
  const now = Date.now();
  if (cryptoCache.data.length > 0 && now - cryptoCache.timestamp < CACHE_TTL) {
    return cryptoCache.data.map(c => mapCrypto(c)).slice(0, limit);
  }

  try {
    const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false`, { cache: 'no-store' });
    if (!response.ok) {
      if (response.status === 429) {
        if (cryptoCache.data.length > 0) {
          cryptoCache.timestamp = now;
          return getCryptoAssets(limit);
        } else {
          console.warn('CoinGecko API limit reached');
          return [];
        }
      }
      const text = await response.text();
      throw new Error(`Failed to fetch crypto data: ${response.status} ${text}`);
    }
    const data = await response.json();
    cryptoCache.data = data;
    cryptoCache.timestamp = now;
    
    return data.map((c: any) => mapCrypto(c)).slice(0, limit);
  } catch (error) {
    if (cryptoCache.data.length > 0) {
      return cryptoCache.data.map(c => mapCrypto(c)).slice(0, limit);
    }
    console.warn('Error fetching crypto:', error);
    return [];
  }
}

export async function getCryptoAsset(id: string): Promise<Asset | null> {
  const now = Date.now();
  
  if (notFoundCache.has(`crypto_${id}`) && now - notFoundCache.get(`crypto_${id}`)! < CACHE_TTL * 2) {
    return null;
  }

  const cached = singleCryptoCache.get(id);
  if (cached && now - cached.timestamp < CACHE_TTL) {
    return mapCrypto(cached.data);
  }

  try {
    const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${id}`, { cache: 'no-store' });
    if (!response.ok) {
      if (response.status === 404) {
        notFoundCache.set(`crypto_${id}`, now);
        return null;
      }
      if (response.status === 429 && cached) {
        cached.timestamp = now;
        return mapCrypto(cached.data);
      }
      const text = await response.text();
      throw new Error(`Failed to fetch crypto data: ${response.status} ${text}`);
    }
    const data = await response.json();
    const coin = data[0];
    if (!coin) return null;

    singleCryptoCache.set(id, { data: coin, timestamp: now });
    return mapCrypto(coin);
  } catch (error) {
    if (cached) return mapCrypto(cached.data);
    console.warn('Error fetching single crypto:', error);
    return null;
  }
}

export async function getStockQuote(symbol: string): Promise<Asset | null> {
  const upperSymbol = symbol.toUpperCase();
  if (!FINNHUB_API_KEY) {
    console.warn('Finnhub API key not found. Please set VITE_FINNHUB_API_KEY in .env');
    return null;
  }
  
  const now = Date.now();
  
  if (notFoundCache.has(`stock_${upperSymbol}`) && now - notFoundCache.get(`stock_${upperSymbol}`)! < CACHE_TTL * 2) {
    return null;
  }

  const cached = stockCache.get(upperSymbol);
  if (cached && now - cached.timestamp < CACHE_TTL) {
    return mapStock(cached.data, upperSymbol);
  }
  
  try {
    const response = await fetch(`https://finnhub.io/api/v1/quote?symbol=${upperSymbol}&token=${FINNHUB_API_KEY}`);
    if (!response.ok) {
      if (response.status === 429 && cached) {
        cached.timestamp = now;
        return mapStock(cached.data, upperSymbol);
      }
      const text = await response.text();
      throw new Error(`Failed to fetch stock data: ${response.status} ${text}`);
    }
    const data = await response.json();
    
    if (data.c === 0 && data.d === null) {
      notFoundCache.set(`stock_${upperSymbol}`, now);
      return null;
    }
    
    stockCache.set(upperSymbol, { data, timestamp: now });
    return mapStock(data, upperSymbol);
  } catch (error) {
    if (cached) return mapStock(cached.data, upperSymbol);
    console.warn('Error fetching stock:', error);
    return null;
  }
}

export async function searchAssets(query: string): Promise<Asset[]> {
  const now = Date.now();
  const cached = searchCache.get(query);
  if (cached && now - cached.timestamp < CACHE_TTL) {
    return cached.data.map(applyJitterToAsset);
  }

  const results: Asset[] = [];
  
  try {
    const allCrypto = await getCryptoAssets(100);
    const lowerQuery = query.toLowerCase();
    const matchedCrypto = allCrypto
      .filter(c => c.symbol.toLowerCase().includes(lowerQuery) || c.name.toLowerCase().includes(lowerQuery))
      .slice(0, 5);
      
    // Remove jitter for the base cache, it gets mapped on return
    results.push(...matchedCrypto.map(c => ({ ...c, price: c.price })));
  } catch (e) {
    if (!cached) console.warn('Error searching crypto:', e);
  }
  
  if (FINNHUB_API_KEY) {
    try {
      const stockRes = await fetch(`https://finnhub.io/api/v1/search?q=${query}&token=${FINNHUB_API_KEY}`);
      if (stockRes.ok) {
        const data = await stockRes.json();
        const topStocks = data.result.filter((r: any) => r.type === 'Common Stock').slice(0, 3);
        
        for (const stock of topStocks) {
          const quote = await getStockQuote(stock.symbol);
          if (quote) {
            quote.name = stock.description; // Override name 
            results.push({ ...quote, price: quote.price }); // No jitter for base cache
          }
        }
      } else if (stockRes.status === 429 && cached) {
        cached.timestamp = now;
        return cached.data.map(applyJitterToAsset);
      }
    } catch (e) {
      if (!cached) console.warn('Error searching stocks:', e);
    }
  }
  
  searchCache.set(query, { data: results, timestamp: now });
  return results.map(applyJitterToAsset);
}

export async function getMarketNews(symbol?: string) {
  if (!FINNHUB_API_KEY) return [];
  
  const cacheKey = symbol || 'general';
  const now = Date.now();
  const cached = newsCache.get(cacheKey);
  
  if (cached && now - cached.timestamp < 300000) {
    return cached.data;
  }
  
  try {
    const today = new Date().toISOString().split('T')[0];
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const url = symbol 
      ? `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${lastWeek}&to=${today}&token=${FINNHUB_API_KEY}`
      : `https://finnhub.io/api/v1/news?category=general&token=${FINNHUB_API_KEY}`;
      
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 429 && cached) {
        cached.timestamp = now;
        return cached.data;
      }
      const text = await response.text();
      throw new Error(`Failed to fetch news: ${response.status} ${text}`);
    }
    const data = await response.json();
    newsCache.set(cacheKey, { data, timestamp: now });
    return data;
  } catch (error) {
    if (cached) return cached.data;
    console.warn('Error fetching news:', error);
    return [];
  }
}
