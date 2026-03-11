import React, { useMemo } from 'react';
import { 
  ComposedChart, 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  Area,
  Cell
} from 'recharts';
import { HistoricalPrice } from '../../types';
import { calculateEMA, calculateSMA, calculateRSI, calculateMACD } from '../../lib/indicators';
import { cn } from '../../lib/utils';

interface Props {
  data: HistoricalPrice[];
  chartType: 'line' | 'candle';
  symbol: string;
  isUp: boolean;
  showEMA?: boolean;
  showSMA?: boolean;
}

export function AdvancedChart({ data, chartType, symbol, isUp, showEMA = true, showSMA = true }: Props) {
  const ema20 = useMemo(() => calculateEMA(data, 20), [data]);
  const sma50 = useMemo(() => calculateSMA(data, 50), [data]);
  const rsi = useMemo(() => calculateRSI(data, 14), [data]);
  const macd = useMemo(() => calculateMACD(data), [data]);

  // Transform data for the main chart to include indicators
  const chartData = useMemo(() => {
    return data.map((d, i) => {
      const emaVal = ema20.find(e => e.timestamp === d.timestamp)?.value;
      const smaVal = sma50.find(s => s.timestamp === d.timestamp)?.value;
      return {
        ...d,
        ema20: emaVal,
        sma50: smaVal,
        // For candle representation in ComposedChart
        openClose: [d.open, d.close],
        lowHigh: [d.low, d.high],
        isUp: d.close >= d.open
      };
    });
  }, [data, ema20, sma50]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border p-3 rounded-lg shadow-xl text-xs space-y-1">
          <p className="font-bold border-b border-border pb-1 mb-1">{label}</p>
          <p className="flex justify-between gap-4">
            <span className="text-muted-foreground">Price:</span>
            <span className="font-mono font-bold">${payload[0].value.toLocaleString()}</span>
          </p>
          {payload.find((p: any) => p.dataKey === 'ema20') && (
            <p className="flex justify-between gap-4">
              <span className="text-blue-400">EMA 20:</span>
              <span className="font-mono">${payload.find((p: any) => p.dataKey === 'ema20').value.toFixed(2)}</span>
            </p>
          )}
          {payload.find((p: any) => p.dataKey === 'sma50') && (
            <p className="flex justify-between gap-4">
              <span className="text-yellow-400">SMA 50:</span>
              <span className="font-mono">${payload.find((p: any) => p.dataKey === 'sma50').value.toFixed(2)}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Main Price Chart */}
      <div className="h-[300px] w-full bg-background/50 rounded-xl overflow-hidden relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} opacity={0.5} />
            <XAxis dataKey="date" hide />
            <YAxis 
              domain={['auto', 'auto']} 
              orientation="right"
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Price Area for Line Chart */}
            {chartType === 'line' && (
              <Area
                type="monotone"
                dataKey="close"
                stroke={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"}
                fill={`url(#colorPrice)`}
                strokeWidth={2}
              />
            )}

            {/* Candlestick - Simulated with Bar for simplicity in Recharts without custom shapes */}
            {chartType === 'candle' && (
              <Bar dataKey="openClose">
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.close >= entry.open ? "hsl(var(--success))" : "hsl(var(--destructive))"} 
                    opacity={0.8}
                  />
                ))}
              </Bar>
            )}

            {/* Overlays */}
            {showEMA && (
              <Line 
                type="monotone" 
                dataKey="ema20" 
                stroke="#3b82f6" 
                strokeWidth={1.5} 
                dot={false} 
                name="EMA 20"
              />
            )}
            {showSMA && (
              <Line 
                type="monotone" 
                dataKey="sma50" 
                stroke="#f59e0b" 
                strokeWidth={1.5} 
                dot={false} 
                name="SMA 50"
              />
            )}

            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={isUp ? "hsl(var(--success))" : "hsl(var(--destructive))"} stopOpacity={0}/>
              </linearGradient>
            </defs>
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* RSI Oscillator */}
      <div className="h-[80px] w-full bg-background/30 rounded-lg p-2 relative">
        <div className="absolute top-2 left-2 text-[10px] uppercase font-bold text-muted-foreground z-10">RSI (14)</div>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rsi}>
            <YAxis domain={[0, 100]} hide />
            <XAxis dataKey="timestamp" hide />
            <ReferenceLine y={70} stroke="hsl(var(--destructive))" strokeDasharray="3 3" opacity={0.5} />
            <ReferenceLine y={30} stroke="hsl(var(--success))" strokeDasharray="3 3" opacity={0.5} />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#8b5cf6" 
              strokeWidth={1.5} 
              dot={false} 
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* MACD Oscillator */}
      <div className="h-[100px] w-full bg-background/30 rounded-lg p-2 relative">
        <div className="absolute top-2 left-2 text-[10px] uppercase font-bold text-muted-foreground z-10">MACD (12, 26, 9)</div>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={macd}>
            <YAxis hide domain={['auto', 'auto']} />
            <XAxis dataKey="timestamp" hide />
            <Bar dataKey="histogram">
              {macd.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.histogram >= 0 ? "hsl(var(--success))" : "hsl(var(--destructive))"} opacity={0.5} />
              ))}
            </Bar>
            <Line type="monotone" dataKey="macd" stroke="#3b82f6" strokeWidth={1} dot={false} />
            <Line type="monotone" dataKey="signal" stroke="#f59e0b" strokeWidth={1} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
