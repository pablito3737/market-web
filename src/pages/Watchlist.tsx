import { useState } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import { Star, TrendingUp, TrendingDown, Trash2, Bell, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export function Watchlist() {
  const { watchlist, assets, removeFromWatchlist } = useMarketStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'all' | 'crypto' | 'stock'>('all');

  // Resolve watchlist IDs to actual Asset objects, filter out any not loaded yet
  const watchlistAssets = watchlist.map(id => assets[id]).filter(Boolean);

  const filteredAssets = watchlistAssets.filter(asset => {
    if (activeTab === 'all') return true;
    return asset.type === activeTab;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Watchlist</h2>
      </div>

      <div className="flex bg-muted rounded-xl p-1 mb-6">
        {['all', 'crypto', 'stock'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "flex-1 py-2 text-sm font-medium rounded-lg transition-colors capitalize",
              activeTab === tab ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab === 'all' ? 'All Assets' : tab === 'crypto' ? 'Crypto' : 'Stocks'}
          </button>
        ))}
      </div>

      <div className="space-y-3 overflow-hidden">
        <AnimatePresence>
          {filteredAssets.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 text-muted-foreground bg-muted/30 rounded-2xl border border-border border-dashed flex flex-col items-center gap-3"
            >
              <Star className="w-10 h-10 opacity-40" />
              <div>
                <p className="font-medium text-foreground">Your watchlist is empty</p>
                <p className="text-sm">Explore markets and star assets to track them here.</p>
              </div>
              <button
                onClick={() => navigate('/markets')}
                className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Explore Markets
              </button>
            </motion.div>
          ) : (
            filteredAssets.map((asset) => (
              <motion.div
                key={asset.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, x: -100, transition: { duration: 0.2 } }}
                className="relative group touch-pan-y"
              >
                {/* Background Actions for Swipe */}
                <div className="absolute inset-0 bg-destructive rounded-2xl flex items-center justify-end px-6 z-0">
                  <Trash2 className="w-5 h-5 text-white" />
                </div>

                <motion.div
                  drag="x"
                  dragConstraints={{ left: -80, right: 0 }}
                  dragElastic={0.1}
                  onDragEnd={(e, info) => {
                    const threshold = -50;
                    if (info.offset.x < threshold) {
                      removeFromWatchlist(asset.id);
                    }
                  }}
                  className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between relative z-10 cursor-pointer shadow-sm active:cursor-grabbing hover:bg-muted/30 transition-colors"
                  onClick={(e) => {
                    // Prevent navigation if dragged
                    if (e.defaultPrevented) return;
                    navigate(`/markets/${asset.id}`);
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg pointer-events-none">
                      {asset.symbol.charAt(0)}
                    </div>
                    <div className="pointer-events-none">
                      <div className="font-bold flex items-center gap-2">
                        {asset.symbol}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-1 max-w-[120px]">
                        {asset.name}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right pointer-events-none">
                    <div className="font-bold tracking-tight">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                    </div>
                    <div className={cn("text-xs font-medium flex items-center justify-end gap-1 mt-0.5", asset.change24h >= 0 ? "text-success" : "text-destructive")}>
                      {asset.change24h >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {Math.abs(asset.changePercent).toFixed(2)}%
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      
      {filteredAssets.length > 0 && (
        <p className="text-xs text-muted-foreground text-center mt-6">
          Swipe left on an asset to remove it from your watchlist.
        </p>
      )}
    </div>
  );
}
