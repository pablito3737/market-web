import { create } from 'zustand';
import { MarketAsset, HistoricalPrice, Alert } from '../types';

interface MarketState {
  assets: Record<string, MarketAsset>; // Quick lookup by ID map
  watchlist: string[]; // asset IDs
  historicalData: Record<string, HistoricalPrice[]>; // Cache
  alerts: Alert[];
  
  // Actions
  setAssets: (assets: MarketAsset[]) => void;
  updateAsset: (asset: Partial<MarketAsset> & { id: string }) => void;
  addToWatchlist: (id: string) => void;
  removeFromWatchlist: (id: string) => void;
  reorderWatchlist: (startIndex: number, endIndex: number) => void;
  setHistoricalData: (id: string, data: HistoricalPrice[]) => void;
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  assets: {},
  watchlist: ['bitcoin', 'ethereum', 'AAPL', 'MSFT', 'EURUSD'],
  historicalData: {},
  alerts: [],
  
  setAssets: (assets) => set((state) => {
    const newAssets = { ...state.assets };
    assets.forEach(a => { newAssets[a.id] = a; });
    return { assets: newAssets };
  }),
  
  updateAsset: (asset) => set((state) => ({
    assets: {
      ...state.assets,
      [asset.id]: { ...(state.assets[asset.id] || {}), ...asset } as MarketAsset
    }
  })),
  
  addToWatchlist: (id) => set((state) => ({
    watchlist: state.watchlist.includes(id) ? state.watchlist : [...state.watchlist, id]
  })),
  
  removeFromWatchlist: (id) => set((state) => ({
    watchlist: state.watchlist.filter(w => w !== id)
  })),
  
  reorderWatchlist: (startIndex, endIndex) => set((state) => {
    const result = Array.from(state.watchlist);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return { watchlist: result };
  }),
  
  setHistoricalData: (id, data) => set((state) => ({
    historicalData: { ...state.historicalData, [id]: data }
  })),
  
  addAlert: (alert) => set((state) => ({
    alerts: [...state.alerts, alert]
  })),

  removeAlert: (id) => set((state) => ({
    alerts: state.alerts.filter(a => a.id !== id)
  })),

  toggleAlert: (id) => set((state) => ({
    alerts: state.alerts.map(a => 
      a.id === id ? { ...a, active: !a.active } : a
    )
  })),
}));
