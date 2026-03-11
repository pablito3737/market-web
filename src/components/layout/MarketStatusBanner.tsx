import { useEffect, useState } from 'react';
import { useUIStore } from '../../store/useUIStore';
import { Clock, Globe } from 'lucide-react';
import { cn } from '../../lib/utils';

export function MarketStatusBanner() {
  const { 
    updateMarketStatus, 
    timeUntilClose,
    stocksOpen,
    cryptoOpen,
    forexOpen
  } = useUIStore();
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    // Update every minute (or more frequently if needed)
    const interval = setInterval(() => {
      updateMarketStatus();
      
      const { timeUntilClose } = useUIStore.getState();
      if (timeUntilClose > 0) {
        const h = Math.floor(timeUntilClose / (1000 * 60 * 60));
        const m = Math.floor((timeUntilClose % (1000 * 60 * 60)) / (1000 * 60));
        setTimeStr(`${h}h ${m}m`);
      } else {
        setTimeStr('');
      }
    }, 10000); // Check every 10s to be safe
    
    // Initial call
    updateMarketStatus();
    const state = useUIStore.getState();
    if (state.timeUntilClose > 0) {
        const h = Math.floor(state.timeUntilClose / (1000 * 60 * 60));
        const m = Math.floor((state.timeUntilClose % (1000 * 60 * 60)) / (1000 * 60));
        setTimeStr(`${h}h ${m}m`);
    }

    return () => clearInterval(interval);
  }, [updateMarketStatus]);

  return (
    <div className="bg-muted/50 border-b border-border py-1.5 px-4 text-[11px] font-medium flex items-center justify-between overflow-x-auto no-scrollbar shrink-0">
      <div className="flex items-center gap-4 min-w-max">
        <div className="flex items-center gap-1.5">
          <Globe className="w-3 h-3 text-muted-foreground" />
          <span className="text-muted-foreground">Market Status</span>
        </div>
        
        {/* Stocks */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Stocks:</span>
          {stocksOpen ? (
            <span className="text-success flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span>
              Open {timeStr && <span className="text-muted-foreground text-[10px]">({timeStr} left)</span>}
            </span>
          ) : (
            <span className="text-destructive flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
              Closed
            </span>
          )}
        </div>

        <div className="w-px h-3 bg-border"></div>

        {/* Crypto */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Crypto:</span>
          {cryptoOpen ? (
            <span className="text-success flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span>
              Open (24/7)
            </span>
          ) : (
            <span className="text-destructive font-bold">Offline</span>
          )}
        </div>

        <div className="w-px h-3 bg-border"></div>

        {/* Forex */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Forex:</span>
          {forexOpen ? (
            <span className="text-success flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></span>
              Open
            </span>
          ) : (
            <span className="text-destructive flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
              Closed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
