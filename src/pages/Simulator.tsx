import { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { Gamepad2, TrendingUp, TrendingDown, History, DollarSign } from 'lucide-react';
import { cn } from '../lib/utils';

export function Simulator() {
  const simulatorBalance = usePortfolioStore(state => state.simulatorBalance);
  const simulatorPortfolio = usePortfolioStore(state => state.simulatorPortfolio);
  const simulatorTransactions = usePortfolioStore(state => state.simulatorTransactions);
  const [activeTab, setActiveTab] = useState<'portfolio' | 'history'>('portfolio');

  const totalValue = simulatorPortfolio.reduce((acc, item) => acc + item.amount * item.buyPrice, 0);
  const totalCost = simulatorPortfolio.reduce((acc, item) => acc + item.amount * item.buyPrice, 0);
  const profit = totalValue - totalCost;
  const profitPercent = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Simulator</h2>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-muted-foreground mb-2">
          <DollarSign className="w-4 h-4" />
          <span className="text-sm font-medium">Available Cash</span>
        </div>
        <div className="text-4xl font-bold tracking-tight mb-2">
          ${simulatorBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="flex items-center gap-4 text-sm mt-4">
          <div className="flex flex-col">
            <span className="text-muted-foreground">Portfolio Value</span>
            <span className="font-semibold">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex flex-col">
            <span className="text-muted-foreground">Total Profit</span>
            <span className={cn("font-semibold flex items-center gap-1", profit >= 0 ? "text-success" : "text-destructive")}>
              {profit >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              ${Math.abs(profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('portfolio')}
          className={cn(
            "flex-1 py-3 text-sm font-medium border-b-2 transition-colors",
            activeTab === 'portfolio' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          Holdings
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={cn(
            "flex-1 py-3 text-sm font-medium border-b-2 transition-colors",
            activeTab === 'history' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          History
        </button>
      </div>

      <div className="space-y-3">
        {activeTab === 'portfolio' ? (
          simulatorPortfolio.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed flex flex-col items-center gap-2">
              <Gamepad2 className="w-8 h-8 opacity-50" />
              <p>Your simulation portfolio is empty</p>
              <p className="text-sm">Go to Markets to start trading</p>
            </div>
          ) : (
            simulatorPortfolio.map((item) => {
              const itemValue = item.amount * item.buyPrice;
              const itemCost = item.amount * item.buyPrice;
              const itemProfit = itemValue - itemCost;
              const itemProfitPercent = itemCost > 0 ? (itemProfit / itemCost) * 100 : 0;

              return (
                <div key={item.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {item.symbol.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold">{item.symbol}</div>
                      <div className="text-xs text-muted-foreground">{item.amount} {item.symbol}</div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-semibold">${itemValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <div className={cn("text-xs font-medium flex items-center justify-end gap-1", itemProfit >= 0 ? "text-success" : "text-destructive")}>
                      {itemProfit >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      ${Math.abs(itemProfit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({itemProfitPercent.toFixed(2)}%)
                    </div>
                  </div>
                </div>
              );
            })
          )
        ) : (
          simulatorTransactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed flex flex-col items-center gap-2">
              <History className="w-8 h-8 opacity-50" />
              <p>No transactions yet</p>
            </div>
          ) : (
            simulatorTransactions.map((tx) => (
              <div key={tx.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold", tx.type === 'buy' ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                    {tx.type === 'buy' ? '+' : '-'}
                  </div>
                  <div>
                    <div className="font-semibold flex items-center gap-2">
                      <span className="capitalize">{tx.type}</span> {tx.symbol}
                    </div>
                    <div className="text-xs text-muted-foreground">{new Date(tx.timestamp).toLocaleString()}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold">${(tx.amount * tx.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-xs text-muted-foreground">
                    {tx.amount} @ ${tx.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                  </div>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
