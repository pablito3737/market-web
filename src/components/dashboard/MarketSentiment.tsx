import { Activity, Brain, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function MarketSentiment() {
  const navigate = useNavigate();
  
  // Mock AI summary - in production this would be fetched from the AIStore
  return (
    <div 
      onClick={() => navigate('/ai')}
      className="bg-card border border-border rounded-2xl p-5 shadow-sm block hover:bg-muted/30 transition-colors cursor-pointer"
    >
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex flex-col items-center justify-center text-primary shrink-0 relative">
          <Brain className="w-6 h-6" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-card"></div>
        </div>
        
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold">AI Market Sentiment</h3>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-success/10 text-success px-2 py-0.5 rounded-full">
              Bullish
            </span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            Tech sector showing strong momentum despite macroeconomic headwinds. Crypto markets stabilizing with BTC holding key support levels.
          </p>
        </div>
      </div>
    </div>
  );
}
