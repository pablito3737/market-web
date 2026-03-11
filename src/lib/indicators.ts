import { HistoricalPrice } from '../types';

export interface IndicatorDataPoint {
  timestamp: number;
  value: number;
}

export interface MACDDataPoint {
  timestamp: number;
  macd: number;
  signal: number;
  histogram: number;
}

// Simple Moving Average (SMA)
export function calculateSMA(data: HistoricalPrice[], period: number): IndicatorDataPoint[] {
  if (data.length < period) return [];
  
  const result: IndicatorDataPoint[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({
      timestamp: data[i].timestamp,
      value: sum / period
    });
  }
  return result;
}

// Exponential Moving Average (EMA)
export function calculateEMA(data: HistoricalPrice[], period: number): IndicatorDataPoint[] {
  if (data.length < period) return [];
  
  const result: IndicatorDataPoint[] = [];
  const multiplier = 2 / (period + 1);
  
  // Start with SMA for the first EMA value
  let initialSum = 0;
  for (let i = 0; i < period; i++) {
    initialSum += data[i].close;
  }
  let prevEma = initialSum / period;
  
  result.push({
    timestamp: data[period - 1].timestamp,
    value: prevEma
  });
  
  for (let i = period; i < data.length; i++) {
    const currentEma = (data[i].close - prevEma) * multiplier + prevEma;
    result.push({
      timestamp: data[i].timestamp,
      value: currentEma
    });
    prevEma = currentEma;
  }
  
  return result;
}

// Relative Strength Index (RSI)
export function calculateRSI(data: HistoricalPrice[], period: number = 14): IndicatorDataPoint[] {
  if (data.length <= period) return [];
  
  const result: IndicatorDataPoint[] = [];
  
  let gains = 0;
  let losses = 0;
  
  // Calculate initial average gain/loss
  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change > 0) gains += change;
    else losses -= change;
  }
  
  let avgGain = gains / period;
  let avgLoss = losses / period;
  
  // First RSI value
  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  let rsi = avgLoss === 0 ? 100 : 100 - (100 / (1 + rs));
  
  result.push({
    timestamp: data[period].timestamp,
    value: rsi
  });
  
  // Calculate smoothed RSI for the rest
  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    let gain = 0;
    let loss = 0;
    
    if (change > 0) gain = change;
    else loss = -change;
    
    avgGain = ((avgGain * (period - 1)) + gain) / period;
    avgLoss = ((avgLoss * (period - 1)) + loss) / period;
    
    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi = avgLoss === 0 ? 100 : 100 - (100 / (1 + rs));
    
    result.push({
      timestamp: data[i].timestamp,
      value: rsi
    });
  }
  
  return result;
}

// Moving Average Convergence Divergence (MACD)
export function calculateMACD(
  data: HistoricalPrice[], 
  shortPeriod: number = 12, 
  longPeriod: number = 26, 
  signalPeriod: number = 9
): MACDDataPoint[] {
  if (data.length < longPeriod + signalPeriod) return [];
  
  const shortEMA = calculateEMA(data, shortPeriod);
  const longEMA = calculateEMA(data, longPeriod);
  
  // Align timestamps (Long EMA starts later)
  const macdLine: IndicatorDataPoint[] = [];
  const startIndex = longPeriod - 1;
  const shortStartIndex = startIndex - (shortPeriod - 1);
  
  for (let i = 0; i < longEMA.length; i++) {
    const shortVal = shortEMA[shortStartIndex + i].value;
    const longVal = longEMA[i].value;
    macdLine.push({
      timestamp: longEMA[i].timestamp,
      value: shortVal - longVal
    });
  }
  
  // Calculate signal line (EMA of MACD line)
  // We need to map IndicatorDataPoint to something calculateEMA can use, 
  // or just write a quick inline EMA for the MACD values
  
  if (macdLine.length < signalPeriod) return [];
  
  const result: MACDDataPoint[] = [];
  const multiplier = 2 / (signalPeriod + 1);
  
  // Initial SMA for Signal
  let sum = 0;
  for (let i = 0; i < signalPeriod; i++) {
    sum += macdLine[i].value;
  }
  let prevSignal = sum / signalPeriod;
  
  result.push({
    timestamp: macdLine[signalPeriod - 1].timestamp,
    macd: macdLine[signalPeriod - 1].value,
    signal: prevSignal,
    histogram: macdLine[signalPeriod - 1].value - prevSignal
  });
  
  for (let i = signalPeriod; i < macdLine.length; i++) {
    const currentSignal = (macdLine[i].value - prevSignal) * multiplier + prevSignal;
    result.push({
      timestamp: macdLine[i].timestamp,
      macd: macdLine[i].value,
      signal: currentSignal,
      histogram: macdLine[i].value - currentSignal
    });
    prevSignal = currentSignal;
  }
  
  return result;
}

// Average True Range (ATR)
export function calculateATR(data: HistoricalPrice[], period: number = 14): IndicatorDataPoint[] {
  if (data.length <= period) return [];
  
  const trueRanges: number[] = [];
  
  // True range for the first candle is just High - Low
  trueRanges.push(data[0].high - data[0].low);
  
  for (let i = 1; i < data.length; i++) {
    const tr1 = data[i].high - data[i].low;
    const tr2 = Math.abs(data[i].high - data[i - 1].close);
    const tr3 = Math.abs(data[i].low - data[i - 1].close);
    trueRanges.push(Math.max(tr1, tr2, tr3));
  }
  
  const result: IndicatorDataPoint[] = [];
  
  // First ATR is simple average of TRs
  let initialSum = 0;
  for (let i = 0; i < period; i++) {
    initialSum += trueRanges[i];
  }
  let prevAtr = initialSum / period;
  
  result.push({
    timestamp: data[period - 1].timestamp,
    value: prevAtr
  });
  
  // Smoothed ATR (RMA) calculation
  for (let i = period; i < data.length; i++) {
    const currentAtr = ((prevAtr * (period - 1)) + trueRanges[i]) / period;
    result.push({
      timestamp: data[i].timestamp,
      value: currentAtr
    });
    prevAtr = currentAtr;
  }
  
  return result;
}
