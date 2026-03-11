import { HistoricalPrice } from '../types';

export interface DetectedPattern {
  name: string;
  type: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number;
  description: string;
}

// Helper to find local peaks/troughs
function getExtremums(data: HistoricalPrice[], window: number = 3) {
  const peaks: { index: number; value: number }[] = [];
  const troughs: { index: number; value: number }[] = [];

  for (let i = window; i < data.length - window; i++) {
    const isPeak = data.slice(i - window, i + window + 1).every(d => d.high <= data[i].high);
    const isTrough = data.slice(i - window, i + window + 1).every(d => d.low >= data[i].low);
    
    if (isPeak) peaks.push({ index: i, value: data[i].high });
    if (isTrough) troughs.push({ index: i, value: data[i].low });
  }

  return { peaks, troughs };
}

// Percentage difference helper
const pctDiff = (a: number, b: number) => Math.abs(a - b) / Math.max(a, b);

export function detectPatterns(data: HistoricalPrice[]): DetectedPattern[] {
  if (data.length < 20) return [];

  const patterns: DetectedPattern[] = [];
  const { peaks, troughs } = getExtremums(data, 2);
  const currentPrice = data[data.length - 1].close;

  // 1. Double Bottom Detection
  if (troughs.length >= 2) {
    const t1 = troughs[troughs.length - 2];
    const t2 = troughs[troughs.length - 1];
    
    // Troughs must be roughly at the same price level (within 2%)
    if (pctDiff(t1.value, t2.value) < 0.02) {
      // Find peak between them
      const peakBetween = peaks.find(p => p.index > t1.index && p.index < t2.index);
      
      if (peakBetween) {
        // If price recently broke above the neckline (peak between bottoms)
        if (currentPrice > peakBetween.value) {
           patterns.push({
             name: 'Double Bottom Breakout',
             type: 'Bullish',
             confidence: 85,
             description: 'Price successfully broke above the neckline of a double bottom formation.'
           });
        } else if (currentPrice > t2.value && currentPrice < peakBetween.value && (data.length - 1 - t2.index) < 5) {
           patterns.push({
             name: 'Double Bottom Forming',
             type: 'Bullish',
             confidence: 60,
             description: 'A second bottom has formed, anticipating a move toward the neckline.'
           });
        }
      }
    }
  }

  // 2. Head & Shoulders Detection (Bearish)
  if (peaks.length >= 3) {
    const p1 = peaks[peaks.length - 3]; // Left Shoulder
    const p2 = peaks[peaks.length - 2]; // Head
    const p3 = peaks[peaks.length - 1]; // Right Shoulder

    // Head must be highest. Shoulders roughly equal.
    if (p2.value > p1.value && p2.value > p3.value && pctDiff(p1.value, p3.value) < 0.03) {
      // Find neckline (lowest point between shoulders)
      const necklineTroughs = troughs.filter(t => t.index > p1.index && t.index < p3.index);
      if (necklineTroughs.length > 0) {
        const neckline = Math.min(...necklineTroughs.map(t => t.value));
        
        if (currentPrice < neckline && (data.length - 1 - p3.index) < 10) {
          patterns.push({
            name: 'Head & Shoulders Breakout',
            type: 'Bearish',
            confidence: 80,
            description: 'Price broke below the neckline of a classic Head & Shoulders pattern.'
          });
        }
      }
    }
  }

  // 3. Simple Breakout from Range
  const last20 = data.slice(-20);
  const maxHigh = Math.max(...last20.slice(0, 18).map(d => d.high));
  const minLow = Math.min(...last20.slice(0, 18).map(d => d.low));
  const range = maxHigh - minLow;
  
  if (range / minLow < 0.05) { // Tight range constraint (consolidation)
    if (currentPrice > maxHigh * 1.005) {
      patterns.push({
        name: 'Bullish Range Breakout',
        type: 'Bullish',
        confidence: 75,
        description: 'Price has broken upward out of recent deep consolidation.'
      });
    } else if (currentPrice < minLow * 0.995) {
      patterns.push({
        name: 'Bearish Range Breakdown',
        type: 'Bearish',
        confidence: 75,
        description: 'Price has broken downward from recent support levels.'
      });
    }
  }

  // 4. Momentum Trend Continuation
  const recentGains = data.slice(-5).filter(d => d.close > d.open).length;
  if (recentGains >= 4) { // 4 out of last 5 candles are green
    const totalMove = (data[data.length - 1].close - data[data.length - 5].open) / data[data.length - 5].open;
    if (totalMove > 0.03) {
      patterns.push({
        name: 'Strong Bullish Momentum',
        type: 'Bullish',
        confidence: 70,
        description: 'Consecutive advancing periods indicating strong short-term buyer control.'
      });
    }
  }

  return patterns;
}
