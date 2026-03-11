import { useState, useEffect } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useMarketStore } from '../store/useMarketStore';
import { MarketAsset as Asset } from '../types';
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Activity, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { getCryptoAssets, getStockQuote } from '../services/marketApi';
import { TopMovers } from '../components/dashboard/TopMovers';
import { MarketSentiment } from '../components/dashboard/MarketSentiment';

const mockChartData = Array.from({ length: 20 }).map((_, i) => ({
  time: i,
  value: 10000 + Math.random() * 2000 - 1000 + i * 100
}));

export function Home() {
  const portfolio = usePortfolioStore(state => state.portfolio);
  const watchlist = useMarketStore(state => state.watchlist);
  const navigate = useNavigate();
  const [watchlistAssets, setWatchlistAssets] = useState<Asset[]>([]);
  const [loadingWatchlist, setLoadingWatchlist] = useState(true);
  const [portfolioPrices, setPortfolioPrices] = useState<Record<string, number>>({});
  
  const totalValue = portfolio.reduce((acc, item) => acc + item.amount * (portfolioPrices[item.id] || item.buyPrice), 0);
  const totalCost = portfolio.reduce((acc, item) => acc + item.amount * item.buyPrice, 0);
  const profit = totalValue - totalCost;
  const profitPercent = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  useEffect(() => {
    async function loadPortfolioPrices() {
      if (portfolio.length === 0) return;
      
      try {
        const cryptoData = await getCryptoAssets(100);
        const newPrices: Record<string, number> = {};
        
        for (const item of portfolio) {
          if (item.type === 'crypto') {
            const match = cryptoData.find(c => c.id === item.id);
            if (match) newPrices[item.id] = match.price;
          } else {
            const match = await getStockQuote(item.id);
            if (match) newPrices[item.id] = match.price;
          }
        }
        
        setPortfolioPrices(newPrices);
      } catch (e) {
        console.warn('Error loading portfolio prices:', e);
      }
    }
    
    loadPortfolioPrices();
    const interval = setInterval(loadPortfolioPrices, 2000);
    return () => clearInterval(interval);
  }, [portfolio]);

  useEffect(() => {
    async function loadWatchlist(showLoading = true) {
      if (watchlist.length === 0) {
        setWatchlistAssets([]);
        setLoadingWatchlist(false);
        return;
      }
      
      if (showLoading) setLoadingWatchlist(true);
      try {
        // Fetch all crypto to easily filter, or fetch individually
        const cryptoData = await getCryptoAssets(100);
        const assets: Asset[] = [];
        
        for (const id of watchlist) {
          const cryptoMatch = cryptoData.find(c => c.id === id);
          if (cryptoMatch) {
            assets.push(cryptoMatch);
          } else {
            // Try stock
            const stockMatch = await getStockQuote(id);
            if (stockMatch) {
              assets.push(stockMatch);
            }
          }
        }
        
        setWatchlistAssets(assets);
      } catch (e) {
        console.warn('Error loading watchlist:', e);
      } finally {
        if (showLoading) setLoadingWatchlist(false);
      }
    }
    
    loadWatchlist();
    
    const interval = setInterval(() => {
      loadWatchlist(false); // Don't show loading spinner on background refresh
    }, 2000);
    
    return () => clearInterval(interval);
  }, [watchlist]);

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
      </div>

      {/* Portfolio Overview Card */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-muted-foreground mb-2">
          <Wallet className="w-4 h-4" />
          <span className="text-sm font-medium">Total Balance</span>
        </div>
        <div className="text-4xl font-bold tracking-tight mb-2">
          ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className={cn("flex items-center gap-1 text-sm font-medium", profit >= 0 ? 'text-success' : 'text-destructive')}>
          {profit >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          <span>${Math.abs(profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span className="opacity-80">({profitPercent.toFixed(2)}%)</span>
          <span className="text-muted-foreground ml-1 font-normal">All time</span>
        </div>

        <div className="h-[120px] mt-6 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockChartData}>
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2} 
                dot={false} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Sentiment */}
      <MarketSentiment />

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => navigate('/markets')}
          className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors rounded-xl p-4 flex flex-col items-center justify-center gap-2"
        >
          <TrendingUp className="w-6 h-6" />
          <span className="font-medium text-sm">Trade</span>
        </button>
        <button 
          onClick={() => navigate('/ai')}
          className="bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors rounded-xl p-4 flex flex-col items-center justify-center gap-2"
        >
          <Activity className="w-6 h-6" />
          <span className="font-medium text-sm">Analyze</span>
        </button>
      </div>

      {/* Top Movers */}
      <TopMovers />

      {/* Watchlist Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Watchlist</h3>
          <button onClick={() => navigate('/markets')} className="text-sm text-primary font-medium">See all</button>
        </div>
        <div className="space-y-3">
          {loadingWatchlist ? (
            <div className="text-center py-8 text-muted-foreground">Loading watchlist data...</div>
          ) : watchlistAssets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed">
              Your watchlist is empty
            </div>
          ) : (
            watchlistAssets.slice(0, 5).map((asset) => (
              <div 
                key={asset.id} 
                onClick={() => navigate(`/markets/${asset.id}`)}
                className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {asset.symbol.charAt(0)}
                  </div>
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
    </div>
  );
}
