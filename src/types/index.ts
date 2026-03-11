export type AssetItemType = 'stock' | 'crypto' | 'forex';

export interface MarketAsset {
  id: string; // e.g., 'bitcoin', 'AAPL'
  symbol: string; // e.g., 'BTC', 'AAPL'
  name: string;
  type: AssetItemType;
  price: number;
  change24h: number; // raw value difference, or percentage (usually percent is changePercent)
  changePercent: number; // percentage change
  volume: number;
  marketCap: number;
  lastUpdated: string; // ISO Timestamp
}

export interface HistoricalPrice {
  symbol: string;
  timestamp: number; // UNIX timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AIInsight {
  symbol: string;
  prediction: 'Bullish' | 'Neutral' | 'Bearish';
  confidenceScore: number; // 0.00 to 1.00
  timeframe: '1h' | '4h' | '1d' | '1w';
  reasoningPoints: string[];
  newsImpact: 'Positive' | 'Neutral' | 'Negative';
  volatilityRisk: 'Low' | 'Medium' | 'High';
  lastUpdated: string; // ISO Timestamp
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  timestamp: number; // UNIX timestamp
  aiSummary: string;
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  relatedSymbol: string | null;
  impactScore: number; // 0 (Low) to 10 (Critical)
  url: string;
  image?: string;
}

export interface PortfolioItem {
  id: string;
  type: AssetItemType;
  symbol: string;
  name: string;
  amount: number;
  buyPrice: number;
}

export interface SimulatorTrade {
  id: string;
  assetId: string;
  symbol: string;
  type: 'buy' | 'sell';
  amount: number;
  price: number;
  timestamp: number;
  realizedPnl?: number; // for sells
}

export interface Alert {
  id: string;
  assetId: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  active: boolean;
}
