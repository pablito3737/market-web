import { create } from 'zustand';
import { AIInsight, NewsItem } from '../types';

interface AIState {
  insights: Record<string, AIInsight>;
  news: NewsItem[];
  lastHighImpactEvent: { symbol: string, timestamp: number } | null;
  
  // Actions
  setInsight: (symbol: string, insight: AIInsight) => void;
  setNews: (news: NewsItem[]) => void;
  addNewsItems: (items: NewsItem[]) => void;
  triggerHighImpactEvent: (symbol: string) => void;
}

export const useAIStore = create<AIState>((set) => ({
  insights: {},
  news: [],
  lastHighImpactEvent: null,
  
  setInsight: (symbol, insight) => set((state) => ({
    insights: { ...state.insights, [symbol]: { ...insight, lastUpdated: new Date().toISOString() } }
  })),
  
  setNews: (news) => set({ news }),
  
  addNewsItems: (items) => set((state) => {
    // Merge without duplicates, sort by timestamp
    const existingIds = new Set(state.news.map(n => n.id));
    const newItems = items.filter(i => !existingIds.has(i.id));
    
    // Check for high impact news (> 7) to trigger refreshes
    const highImpactSymbols = new Set(newItems.filter(n => n.impactScore > 7).map(n => n.relatedSymbol));
    
    const combined = [...newItems, ...state.news].sort((a, b) => b.timestamp - a.timestamp);
    
    // If any high impact found, we can't easily trigger outside but we can update state
    // Actually, triggerHighImpactEvent is better
    return { news: combined.slice(0, 100) }; 
  }),

  triggerHighImpactEvent: (symbol) => set({ 
    lastHighImpactEvent: { symbol, timestamp: Date.now() } 
  })
}));
