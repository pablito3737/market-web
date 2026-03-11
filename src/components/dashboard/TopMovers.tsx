import { useEffect, useState } from 'react';
import { MarketAsset as Asset } from '../../types';
import { getCryptoAssets } from '../../services/marketApi';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export function TopMovers() {
  const [movers, setMovers] = useState<Asset[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchMovers() {
      // Fetch top 50, sort by absolute change, take top 6
      const data = await getCryptoAssets(50);
      const sorted = data.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
      setMovers(sorted.slice(0, 6));
    }
    fetchMovers();
  }, []);

  if (movers.length === 0) {
    return (
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 pt-1 px-4 -mx-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-w-[140px] h-24 bg-card border border-border rounded-2xl p-4 shrink-0 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-muted mb-2"></div>
            <div className="h-4 w-16 bg-muted rounded mb-1"></div>
            <div className="h-3 w-12 bg-muted rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-1">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Top Movers</h3>
      </div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-3 pt-1 px-4 -mx-4 snap-x">
        {movers.map((asset) => (
          <div
            key={asset.id}
            onClick={() => navigate(`/markets/${asset.id}`)}
            className="min-w-[140px] bg-card border border-border rounded-2xl p-4 shrink-0 cursor-pointer hover:bg-muted/50 transition-colors shadow-sm snap-start"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                {asset.symbol.charAt(0)}
              </div>
              <div className={cn("flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-md", asset.changePercent >= 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                {asset.changePercent >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(asset.changePercent).toFixed(1)}%
              </div>
            </div>
            
            <div className="font-bold">{asset.symbol}</div>
            <div className="text-sm text-muted-foreground mt-0.5">
              ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
