import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, TrendingUp, TrendingDown, Clock, Newspaper, LineChart as LineChartIcon, BarChart2 } from 'lucide-react';
import { useMarketStore } from '../store/useMarketStore';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { MarketAsset as Asset } from '../types';
import { getStockQuote, getMarketNews, getCryptoAsset } from '../services/marketApi';
import { AssetAIInsight } from '../components/asset/AssetAIInsight';
import { AssetNews } from '../components/asset/AssetNews';
import { AdvancedChart } from '../components/asset/AdvancedChart';
import { cn } from '../lib/utils';

// Mock historical data generator
const generateHistory = (currentPrice: number, days: number) => {
  let price = currentPrice * (1 - (Math.random() * 0.2 - 0.1)); // Start somewhere near
  return Array.from({ length: days }).map((_, i) => {
    const change = price * (Math.random() * 0.04 - 0.02);
    price += change;
    const open = price - change / 2;
    const close = price;
    const high = Math.max(open, close) + Math.abs(change) * Math.random();
    const low = Math.min(open, close) - Math.abs(change) * Math.random();
    
    return {
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
      price: close,
      open,
      close,
      high,
      low,
      isUp: close >= open
    };
  });
};

export function AssetDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const watchlist = useMarketStore(state => state.watchlist);
  const addToWatchlist = useMarketStore(state => state.addToWatchlist);
  const removeFromWatchlist = useMarketStore(state => state.removeFromWatchlist);
  const buySimulatorAsset = usePortfolioStore(state => state.buySimulatorAsset);
  const simulatorBalance = usePortfolioStore(state => state.simulatorBalance);
  
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [chartType, setChartType] = useState<'line' | 'candle'>('line');
  const [history, setHistory] = useState<any[]>([]);
  
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [tradeAmount, setTradeAmount] = useState('');

  useEffect(() => {
    async function loadAsset(showLoading = true) {
      if (!id) return;
      if (showLoading) setLoading(true);
      
      try {
        // Try crypto first
        const cryptoAsset = await getCryptoAsset(id);
        if (cryptoAsset) {
          setAsset(cryptoAsset);
          return;
        }
        
        // Try stock
        const stock = await getStockQuote(id);
        if (stock) {
          setAsset(stock);
        }
      } catch (e) {
        console.warn('Error loading asset:', e);
      } finally {
        if (showLoading) setLoading(false);
      }
    }
    
    loadAsset();
    
    const interval = setInterval(() => {
      loadAsset(false); // Background refresh
    }, 2000);
    
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    if (asset) {
      // Generate mock history based on timeframe since free APIs for historical data are limited
      const days = timeframe === '1D' ? 24 : timeframe === '1W' ? 7 : timeframe === '1M' ? 30 : 365;
      setHistory(generateHistory(asset.price, days));
    }
  }, [asset?.id, timeframe]);

  const toggleWatchlist = () => {
    if (!asset) return;
    if (watchlist.includes(asset.id)) {
      removeFromWatchlist(asset.id);
    } else {
      addToWatchlist(asset.id);
    }
  };

  const handleTrade = () => {
    if (!asset || !tradeAmount || isNaN(Number(tradeAmount))) return;
    const amount = Number(tradeAmount);
    if (amount <= 0) return;
    
    buySimulatorAsset(asset, amount);
    setShowTradeModal(false);
    setTradeAmount('');
    // Could show a success toast here
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  if (!asset) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        <div className="text-center py-12 text-muted-foreground">Asset not found</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        <button 
          onClick={toggleWatchlist}
          className={cn("p-2 rounded-full hover:bg-muted transition-colors", watchlist.includes(asset.id) ? "text-yellow-500" : "text-muted-foreground")}
        >
          <Star className="w-6 h-6" fill={watchlist.includes(asset.id) ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Price Info */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
            {asset.symbol.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{asset.name}</h1>
            <div className="text-muted-foreground font-medium">{asset.symbol}</div>
          </div>
        </div>
        
        <div className="mt-4">
          <div className="text-4xl font-bold tracking-tight">
            ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
          </div>
          <div className={cn("flex items-center gap-1 text-sm font-medium mt-1", asset.change24h >= 0 ? "text-success" : "text-destructive")}>
            {asset.change24h >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(asset.change24h).toFixed(2)}% (24h)
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button 
          onClick={() => setShowTradeModal(true)}
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded-xl py-3 font-medium"
        >
          Trade (Simulator)
        </button>
      </div>

      {/* AI Analysis */}
      <AssetAIInsight symbol={asset.symbol} history={history} news={[]} />

      {/* Chart Controls */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex bg-muted rounded-lg p-1">
            {['1D', '1W', '1M', '1Y'].map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf as any)}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                  timeframe === tf ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tf}
              </button>
            ))}
          </div>
          
          <div className="flex bg-muted rounded-lg p-1">
            <button
              onClick={() => setChartType('line')}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                chartType === 'line' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LineChartIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setChartType('candle')}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                chartType === 'candle' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <BarChart2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chart */}
        <AdvancedChart 
          data={history} 
          chartType={chartType} 
          symbol={asset.symbol} 
          isUp={asset.change24h >= 0} 
        />
      </div>

      {/* News Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Newspaper className="w-5 h-5" />
          AI-Curated News
        </h3>
        <AssetNews symbol={asset.symbol} isCrypto={asset.type !== 'stock'} />
      </div>

      {/* Trade Modal */}
      {showTradeModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-lg">
            <h3 className="text-xl font-bold mb-4">Trade {asset.symbol}</h3>
            
            <div className="flex justify-between text-sm mb-4">
              <span className="text-muted-foreground">Current Price:</span>
              <span className="font-medium">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</span>
            </div>
            
            <div className="flex justify-between text-sm mb-6">
              <span className="text-muted-foreground">Available Cash:</span>
              <span className="font-medium">${simulatorBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-muted-foreground mb-2">Amount to Buy</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0.00"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  {asset.symbol}
                </div>
              </div>
              {tradeAmount && !isNaN(Number(tradeAmount)) && (
                <div className="text-sm text-muted-foreground mt-2 text-right">
                  Total Cost: ${(Number(tradeAmount) * asset.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowTradeModal(false)}
                className="flex-1 py-3 font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleTrade}
                disabled={!tradeAmount || isNaN(Number(tradeAmount)) || Number(tradeAmount) <= 0 || (Number(tradeAmount) * asset.price) > simulatorBalance}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-xl py-3 font-medium"
              >
                Confirm Buy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
