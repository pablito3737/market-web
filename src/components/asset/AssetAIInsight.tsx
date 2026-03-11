import { useState, useEffect } from 'react';
import { AIInsight, HistoricalPrice, NewsItem } from '../../types';
import { Brain, TrendingUp, TrendingDown, Minus, ShieldAlert, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { generateAIInsight } from '../../services/aiGenerator';
import { useAIStore } from '../../store/useAIStore';

interface Props {
  symbol: string;
  history: HistoricalPrice[];
  news: NewsItem[];
}

export function AssetAIInsight({ symbol, history, news }: Props) {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const lastEvent = useAIStore(state => state.lastHighImpactEvent);
  
  // High Impact Alert state
  const [showAlert, setShowAlert] = useState(false);

  const refreshInsight = () => {
    if (history.length > 0) {
      setIsRefreshing(true);
      // Small artificial delay to show "New Intelligence Detected"
      setTimeout(() => {
        const newInsight = generateAIInsight(symbol, history, news);
        setInsight(newInsight);
        setIsRefreshing(false);
      }, 800);
    }
  };

  useEffect(() => {
    refreshInsight();
  }, [symbol, history]); // Re-run when history updates

  // Listen for high-impact events for this symbol
  useEffect(() => {
    if (lastEvent && lastEvent.symbol === symbol) {
      setShowAlert(true);
      refreshInsight();
      
      // Hide alert after 5 seconds
      const timer = setTimeout(() => setShowAlert(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [lastEvent]);

  if (!insight) {
    return (
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-6 h-6 rounded-full bg-muted"></div>
          <div className="h-5 w-32 bg-muted rounded"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-muted rounded"></div>
          <div className="h-4 w-3/4 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const scoreColor = insight.confidenceScore >= 0.7 
    ? "text-success bg-success/10" 
    : insight.confidenceScore >= 0.5 
      ? "text-yellow-500 bg-yellow-500/10" 
      : "text-destructive bg-destructive/10";

  return (
    <div className="space-y-3">
      {showAlert && (
        <div className="bg-primary/20 border border-primary/30 text-primary px-4 py-2 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider">New Intelligence Detected</span>
        </div>
      )}
      
      <div className={cn("bg-card border border-border rounded-2xl p-5 shadow-sm transition-opacity duration-300", isRefreshing && "opacity-50")}>
        <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          AI Forecast ({insight.timeframe})
        </h3>
        <div className={cn("px-3 py-1 rounded-full font-bold text-sm flex items-center gap-1.5", 
          insight.prediction === 'Bullish' ? "bg-success/10 text-success" : 
          insight.prediction === 'Bearish' ? "bg-destructive/10 text-destructive" : 
          "bg-muted text-foreground"
        )}>
          {insight.prediction === 'Bullish' ? <TrendingUp className="w-4 h-4" /> : 
           insight.prediction === 'Bearish' ? <TrendingDown className="w-4 h-4" /> : 
           <Minus className="w-4 h-4" />}
          {insight.prediction}
        </div>
      </div>

      <div className="mb-5 bg-background border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">Confidence Score</span>
          <span className={cn("text-sm font-bold px-2 py-0.5 rounded-md", scoreColor)}>
            {Math.round(insight.confidenceScore * 100)}%
          </span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn("h-full transition-all duration-1000", 
              insight.confidenceScore >= 0.7 ? "bg-success" : 
              insight.confidenceScore >= 0.5 ? "bg-yellow-500" : "bg-destructive"
            )}
            style={{ width: `${Math.round(insight.confidenceScore * 100)}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Reasoning</h4>
        <ul className="space-y-2">
          {insight.reasoningPoints.map((point, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-border">
        <div>
          <span className="text-xs text-muted-foreground block mb-1">News Impact</span>
          <span className={cn("text-sm font-semibold", 
            insight.newsImpact === 'Positive' ? "text-success" : 
            insight.newsImpact === 'Negative' ? "text-destructive" : "text-foreground"
          )}>{insight.newsImpact}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block mb-1">Volatility Risk</span>
          <div className="flex items-center gap-1 text-sm font-semibold">
            {insight.volatilityRisk === 'High' && <ShieldAlert className="w-4 h-4 text-destructive" />}
            {insight.volatilityRisk}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
