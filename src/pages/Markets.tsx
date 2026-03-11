import { useState, useEffect } from 'react';
import { Search, TrendingUp, TrendingDown, Star } from 'lucide-react';
import { useMarketStore } from '../store/useMarketStore';
import { MarketAsset as Asset } from '../types';
import { getCryptoAssets, searchAssets } from '../services/marketApi';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { MarketBenchmarks } from '../components/markets/MarketBenchmarks';

export function Markets() {
  const [query, setQuery] = useState('');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useMarketStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-refresh every 2 seconds
    const interval = setInterval(async () => {
      if (!query) {
        const data = await getCryptoAssets(20);
        setAssets(data);
      } else {
        const results = await searchAssets(query);
        setAssets(results);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [query]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      if (query) {
        const results = await searchAssets(query);
        setAssets(results);
      } else {
        const data = await getCryptoAssets(20);
        setAssets(data);
      }
      setLoading(false);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const toggleWatchlist = (id: string) => {
    if (watchlist.includes(id)) {
      removeFromWatchlist(id);
    } else {
      addToWatchlist(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Markets</h2>
      </div>

      <MarketBenchmarks />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search stocks, crypto, forex..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-card border border-border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
        />
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading markets...</div>
        ) : assets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed">
            No assets found
          </div>
        ) : (
          assets.map((asset) => (
            <div 
              key={asset.id} 
              onClick={() => navigate(`/markets/${asset.id}`)}
              className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleWatchlist(asset.id); }}
                  className={cn("p-1 rounded-full hover:bg-muted transition-colors", watchlist.includes(asset.id) ? "text-yellow-500" : "text-muted-foreground")}
                >
                  <Star className="w-5 h-5" fill={watchlist.includes(asset.id) ? "currentColor" : "none"} />
                </button>
                <div>
                  <div className="font-semibold">{asset.symbol}</div>
                  <div className="text-xs text-muted-foreground">{asset.name}</div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="font-semibold">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</div>
                <div className={cn("text-xs font-medium flex items-center justify-end gap-1", asset.change24h >= 0 ? "text-success" : "text-destructive")}>
                  {asset.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(asset.change24h).toFixed(2)}%
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
