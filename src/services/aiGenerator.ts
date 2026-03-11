import { AIInsight, HistoricalPrice, NewsItem } from '../types';
import { calculateRSI, calculateMACD, calculateATR } from '../lib/indicators';
import { detectPatterns } from '../lib/patterns';

/**
 * The core intelligence engine.
 * Consumes raw historical price data and related news to generate a deterministic AI forecast.
 */
export function generateAIInsight(
  symbol: string,
  history: HistoricalPrice[],
  news: NewsItem[]
): AIInsight {
  if (!history || history.length < 30) {
    return {
      symbol,
      prediction: 'Neutral',
      confidenceScore: 0.5,
      timeframe: '4h',
      reasoningPoints: ['Insufficient historical data for technical analysis'],
      newsImpact: 'Neutral',
      volatilityRisk: 'Medium',
      lastUpdated: new Date().toISOString()
    };
  }

  // 1. Calculate Technical Indicators
  const rsiData = calculateRSI(history, 14);
  const currentRSI = rsiData.length > 0 ? rsiData[rsiData.length - 1].value : 50;

  const macdData = calculateMACD(history);
  const currentMACD = macdData.length > 0 ? macdData[macdData.length - 1] : { macd: 0, signal: 0, histogram: 0 };

  const atrData = calculateATR(history, 14);
  const currentATR = atrData.length > 0 ? atrData[atrData.length - 1].value : 0;

  const currentPrice = history[history.length - 1].close;
  const volatilityPct = currentPrice > 0 ? (currentATR / currentPrice) * 100 : 0;

  // 2. Detect Patterns
  const patterns = detectPatterns(history);

  // 3. Analyze News Impact
  let avgImpact = 0;
  let bullishNews = 0;
  let bearishNews = 0;

  news.forEach(item => {
    avgImpact += item.impactScore;
    if (item.sentiment === 'Bullish') bullishNews++;
    else if (item.sentiment === 'Bearish') bearishNews++;
  });

  if (news.length > 0) avgImpact = avgImpact / news.length;

  const newsImpactCategory =
    bullishNews > bearishNews && avgImpact >= 6 ? 'Positive' :
      bearishNews > bullishNews && avgImpact >= 6 ? 'Negative' : 'Neutral';

  // 4. Scoring Logic (Base 50)
  let score = 50;
  const reasoning: string[] = [];

  // RSI Logic
  if (currentRSI < 30) {
    score += 15;
    reasoning.push(`RSI indicates oversold conditions (${currentRSI.toFixed(1)})`);
  } else if (currentRSI > 70) {
    score -= 15;
    reasoning.push(`RSI indicates overbought conditions (${currentRSI.toFixed(1)})`);
  } else {
    reasoning.push(`RSI is neutral (${currentRSI.toFixed(1)})`);
  }

  // MACD Logic
  if (currentMACD.histogram > 0 && currentMACD.macd > currentMACD.signal) {
    score += 10;
    reasoning.push('MACD shows bullish crossover momentum');
  } else if (currentMACD.histogram < 0 && currentMACD.macd < currentMACD.signal) {
    score -= 10;
    reasoning.push('MACD shows bearish crossover momentum');
  }

  // Pattern Logic
  if (patterns.length > 0) {
    // Sort logic to take highest confidence primary pattern
    patterns.sort((a, b) => b.confidence - a.confidence);
    const primaryPattern = patterns[0];

    if (primaryPattern.type === 'Bullish') score += 15;
    if (primaryPattern.type === 'Bearish') score -= 15;

    reasoning.push(primaryPattern.description);
  } else {
    reasoning.push('No distinct classic chart patterns detected currently.');
  }

  // News Logic
  if (newsImpactCategory === 'Positive') {
    score += 10;
    reasoning.push(`Positive news sentiment detected (Avg Impact: ${avgImpact.toFixed(1)}/10)`);
  } else if (newsImpactCategory === 'Negative') {
    score -= 10;
    reasoning.push(`Negative news sentiment detected (Avg Impact: ${avgImpact.toFixed(1)}/10)`);
  }

  // 5. Final Output Generation
  // Clamp score between 0 and 100
  score = Math.max(0, Math.min(100, score));

  let prediction: 'Bullish' | 'Neutral' | 'Bearish' = 'Neutral';
  let confidenceScore = 0.5;

  if (score >= 60) {
    prediction = 'Bullish';
    confidenceScore = score / 100;
  } else if (score <= 40) {
    prediction = 'Bearish';
    confidenceScore = (100 - score) / 100;
  } else {
    prediction = 'Neutral';
    // For neutral, confidence is how close it is to exactly 50
    confidenceScore = 1 - (Math.abs(50 - score) / 50);
  }

  // Volatility Risk mapping based on ATR %
  let volatilityRisk: 'Low' | 'Medium' | 'High' = 'Medium';
  if (volatilityPct > 5) volatilityRisk = 'High'; // e.g. crypto
  else if (volatilityPct < 1.5) volatilityRisk = 'Low'; // e.g. large cap stock

  return {
    symbol,
    prediction,
    confidenceScore,
    timeframe: '4h',
    reasoningPoints: reasoning.slice(0, 4), // Keep max 4 points for UI
    newsImpact: newsImpactCategory,
    volatilityRisk,
    lastUpdated: new Date().toISOString()
  };
}
