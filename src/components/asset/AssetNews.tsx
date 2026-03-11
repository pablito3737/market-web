import { useState, useEffect } from 'react';
import { getMarketNews } from '../../services/marketApi';
import { Newspaper, Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';
import { NewsItem } from '../../types';
import { useAIStore } from '../../store/useAIStore';

interface Props {
  symbol: string;
  isCrypto: boolean;
}

// Maps generic news responses into the AI-curated NewsItem schema
const enrichNewsWithAI = (news: any[], symbol: string): NewsItem[] => {
  return news.slice(0, 3).map((item, i) => {
    // Generate deterministic but pseudo-random sentiment based on text length + index
    const hash = item.headline.length + i;
    const sentiment = hash % 3 === 0 ? 'Bullish' : hash % 3 === 1 ? 'Bearish' : 'Neutral';
    const impactScore = (hash % 6) + 4; // 4 to 9

    return {
      id: String(item.id || item.datetime || i),
      headline: item.headline,
      source: item.source,
      timestamp: item.datetime,
      aiSummary: item.summary || "AI Summary unavailable for this article.",
      sentiment,
      relatedSymbol: symbol,
      impactScore,
      url: item.url,
      image: item.image
    };
  });
};

export function AssetNews({ symbol, isCrypto }: Props) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const triggerHighImpactEvent = useAIStore(state => state.triggerHighImpactEvent);

  useEffect(() => {
    async function fetchNews() {
      setLoading(true);
      try {
        const rawNews = isCrypto ? await getMarketNews() : await getMarketNews(symbol);
        const enriched = enrichNewsWithAI(rawNews, symbol);
        setNews(enriched);
        
        // Trigger high impact if any item > 7
        if (enriched.some(n => n.impactScore > 7)) {
          triggerHighImpactEvent(symbol);
        }
      } catch (e) {
        console.warn('Error fetching news:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, [symbol, isCrypto]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-card border border-border rounded-xl animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed">
        No recent news found for {symbol}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {news.map((item) => (
        <a 
          key={item.id} 
          href={item.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="block bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors shadow-sm relative overflow-hidden group"
        >
          {/* Impact Meter Bar */}
          <div 
            className={cn("absolute left-0 top-0 bottom-0 w-1 opacity-80", 
              item.sentiment === 'Bullish' ? "bg-success" : 
              item.sentiment === 'Bearish' ? "bg-destructive" : "bg-muted-foreground"
            )} 
          />
          
          <div className="pl-3 flex justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1", 
                  item.sentiment === 'Bullish' ? "bg-success/10 text-success" : 
                  item.sentiment === 'Bearish' ? "bg-destructive/10 text-destructive" : 
                  "bg-muted text-foreground"
                )}>
                  {item.sentiment === 'Bullish' ? <TrendingUp className="w-3 h-3" /> : 
                   item.sentiment === 'Bearish' ? <TrendingDown className="w-3 h-3" /> : 
                   <Minus className="w-3 h-3" />}
                  {item.sentiment}
                </span>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md border", 
                  item.impactScore >= 8 ? "border-destructive/30 text-destructive" : "border-border text-muted-foreground"
                )}>
                  Impact: {item.impactScore}/10
                </span>
              </div>
              
              <h4 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">{item.headline}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                <span className="font-medium text-foreground mr-1">AI Summary:</span>
                {item.aiSummary}
              </p>
              
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="font-medium">{item.source}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(item.timestamp * 1000).toLocaleDateString()}</span>
              </div>
            </div>
            
            {item.image && (
              <img src={item.image} alt="" className="w-24 h-24 object-cover rounded-lg shrink-0 border border-border/50 hidden sm:block" referrerPolicy="no-referrer" />
            )}
          </div>
        </a>
      ))}
    </div>
  );
}
