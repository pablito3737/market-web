import { useState } from 'react';
import { Brain, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';
import { getCryptoAssets } from '../services/marketApi';

export function AIAnalysis() {
  const [query, setQuery] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError('');
    setAnalysis('');
    
    let timeoutId: any;
    
    try {
      // Get some real market context to feed the AI
      const marketData = await getCryptoAssets(10);
      const context = marketData.map(c => `${c.symbol}: $${c.price.toFixed(2)} (${c.change24h.toFixed(2)}%)`).join(', ');

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing. Please check your environment variables.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Add a timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error("AI request timed out after 30 seconds. Please try again.")), 30000);
      });
      
      const response = await Promise.race([
        ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: `You are an expert financial AI assistant. Analyze the following user query about financial markets: "${query}". 
          
          Current market context (top 10 crypto): ${context}
          
          Provide ONLY:
          1. A 2-sentence explanation of your choice/analysis.
          2. Your choice with a specific "Confidence Percentage" (e.g., "Confidence: 65% probability of price increase").
          
          Do not provide any more explanation than just that. Format your response clearly using markdown. Do not provide guaranteed financial advice.`,
        }),
        timeoutPromise
      ]) as any;
      
      setAnalysis(response.text || 'No analysis generated.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate analysis.');
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0 h-full flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" />
          AI Market Analysis
        </h2>
      </div>

      <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4 flex items-start gap-3 shrink-0">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold mb-1">Disclaimer</p>
          <p>AI predictions are based on historical data and patterns. They are <strong>not financial advice</strong> and are not guaranteed. Always do your own research before investing.</p>
        </div>
      </div>

      <div className="flex gap-2 shrink-0">
        <input
          type="text"
          placeholder="e.g., Analyze Bitcoin's recent trend..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
          className="flex-1 bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <button
          onClick={handleAnalyze}
          disabled={loading || !query.trim()}
          className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-xl px-6 py-3 font-medium flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          <span className="hidden sm:inline">Analyze</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-card border border-border rounded-2xl p-5 shadow-sm">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p>Analyzing market data and generating insights...</p>
          </div>
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center text-destructive gap-2">
            <AlertCircle className="w-8 h-8" />
            <p>{error}</p>
          </div>
        ) : analysis ? (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {/* Simple markdown rendering for now, could use react-markdown */}
            {analysis.split('\n').map((line, i) => {
              if (line.startsWith('##')) return <h3 key={i} className="text-lg font-bold mt-4 mb-2">{line.replace(/#/g, '').trim()}</h3>;
              if (line.startsWith('#')) return <h2 key={i} className="text-xl font-bold mt-5 mb-3">{line.replace(/#/g, '').trim()}</h2>;
              if (line.startsWith('**')) return <p key={i} className="font-semibold my-2">{line.replace(/\*\*/g, '')}</p>;
              if (line.trim() === '') return <br key={i} />;
              return <p key={i} className="my-1">{line}</p>;
            })}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 opacity-50">
            <Brain className="w-16 h-16" />
            <p className="text-center max-w-sm">Ask the AI to analyze specific assets, market trends, or potential future movements.</p>
          </div>
        )}
      </div>
    </div>
  );
}
