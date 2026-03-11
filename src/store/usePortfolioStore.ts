import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PortfolioItem, SimulatorTrade, MarketAsset } from '../types';

interface PortfolioState {
  portfolio: PortfolioItem[];
  addToPortfolio: (item: PortfolioItem) => void;
  removeFromPortfolio: (id: string) => void;
  updatePortfolioItem: (id: string, amount: number) => void;
  
  // Simulator
  simulatorBalance: number;
  simulatorPortfolio: PortfolioItem[];
  simulatorTransactions: SimulatorTrade[];
  buySimulatorAsset: (asset: MarketAsset, amount: number) => void;
  sellSimulatorAsset: (assetId: string, amount: number, currentPrice: number) => void;
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      portfolio: [],
      addToPortfolio: (item) => set((state) => {
        const existing = state.portfolio.find(p => p.id === item.id);
        if (existing) {
          return {
            portfolio: state.portfolio.map(p => 
              p.id === item.id 
                ? { ...p, amount: p.amount + item.amount, buyPrice: ((p.buyPrice * p.amount) + (item.buyPrice * item.amount)) / (p.amount + item.amount) } 
                : p
            )
          };
        }
        return { portfolio: [...state.portfolio, item] };
      }),
      removeFromPortfolio: (id) => set((state) => ({
        portfolio: state.portfolio.filter(p => p.id !== id)
      })),
      updatePortfolioItem: (id, amount) => set((state) => ({
        portfolio: state.portfolio.map(p => p.id === id ? { ...p, amount } : p)
      })),
      
      simulatorBalance: 100000,
      simulatorPortfolio: [],
      simulatorTransactions: [],
      buySimulatorAsset: (asset, amount) => set((state) => {
        const cost = asset.price * amount;
        if (state.simulatorBalance < cost) return state; // Not enough funds
        
        const existing = state.simulatorPortfolio.find(p => p.id === asset.id);
        const newPortfolio = existing 
          ? state.simulatorPortfolio.map(p => p.id === asset.id ? { ...p, amount: p.amount + amount, buyPrice: ((p.buyPrice * p.amount) + cost) / (p.amount + amount) } : p)
          : [...state.simulatorPortfolio, { id: asset.id, type: asset.type, symbol: asset.symbol, name: asset.name, amount, buyPrice: asset.price }];
          
        const transaction: SimulatorTrade = {
          id: Math.random().toString(36).substr(2, 9),
          assetId: asset.id,
          symbol: asset.symbol,
          type: 'buy',
          amount,
          price: asset.price,
          timestamp: Date.now()
        };
        
        return {
          simulatorBalance: state.simulatorBalance - cost,
          simulatorPortfolio: newPortfolio,
          simulatorTransactions: [transaction, ...state.simulatorTransactions]
        };
      }),
      sellSimulatorAsset: (assetId, amount, currentPrice) => set((state) => {
        const existing = state.simulatorPortfolio.find(p => p.id === assetId);
        if (!existing || existing.amount < amount) return state; // Don't own enough
        
        const revenue = currentPrice * amount;
        const realizedPnl = revenue - (existing.buyPrice * amount);
        
        const newPortfolio = existing.amount === amount
          ? state.simulatorPortfolio.filter(p => p.id !== assetId)
          : state.simulatorPortfolio.map(p => p.id === assetId ? { ...p, amount: p.amount - amount } : p);
          
        const transaction: SimulatorTrade = {
          id: Math.random().toString(36).substr(2, 9),
          assetId: existing.id,
          symbol: existing.symbol,
          type: 'sell',
          amount,
          price: currentPrice,
          timestamp: Date.now(),
          realizedPnl
        };
        
        return {
          simulatorBalance: state.simulatorBalance + revenue,
          simulatorPortfolio: newPortfolio,
          simulatorTransactions: [transaction, ...state.simulatorTransactions]
        };
      }),
    }),
    {
      name: 'marketpulse-portfolio',
    }
  )
);
