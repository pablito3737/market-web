import { useEffect, useState } from 'react';
import { getStockQuote } from '../../services/marketApi';
import { MarketAsset as Asset } from '../../types';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

const BENCHMARKS = [
  { symbol: 'SPY', label: 'S&P 500' },
  { symbol: 'QQQ', label: 'NASDAQ' },
  { symbol: 'DIA', label: 'DOW JONES' },
  { symbol: 'GLD', label: 'GOLD' },
];

export function MarketBenchmarks() {
  const [data, setData] = useState<Record<string, Asset>>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadBenchmarks() {
      const results: Record<string, Asset> = {};
      for (const b of BENCHMARKS) {
        const quote = await getStockQuote(b.symbol);
        if (quote) {
          results[b.symbol] = quote;
        }
      }
      setData(results);
      setLoading(false);
    }
    loadBenchmarks();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-20 bg-card border border-border rounded-xl animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3">Global Benchmarks</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {BENCHMARKS.map(b => {
          const asset = data[b.symbol];
          if (!asset) return null;
          
          return (
            <div 
              key={b.symbol}
              onClick={() => navigate(`/markets/${asset.id}`)}
              className="bg-card border border-border rounded-xl p-3 cursor-pointer hover:bg-muted/50 transition-colors shadow-sm"
            >
              <div className="text-xs text-muted-foreground font-medium mb-1">{b.label}</div>
              <div className="font-bold tracking-tight">
                ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={cn("text-xs font-medium flex items-center gap-1 mt-1", asset.changePercent >= 0 ? "text-success" : "text-destructive")}>
                {asset.changePercent >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(asset.changePercent).toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
