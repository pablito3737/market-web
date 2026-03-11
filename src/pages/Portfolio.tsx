import React, { useState } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Wallet, TrendingUp, TrendingDown, AlertTriangle, Search, Gamepad2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { searchAssets } from '../services/marketApi';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export function Portfolio() {
  const portfolio = usePortfolioStore(state => state.portfolio);
  const addToPortfolio = usePortfolioStore(state => state.addToPortfolio);
  const removeFromPortfolio = usePortfolioStore(state => state.removeFromPortfolio);
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<any | null>(null);
  const [amount, setAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length > 2) {
      setIsSearching(true);
      const results = await searchAssets(query);
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  };

  const handleAdd = () => {
    if (!selectedAsset || !amount || !buyPrice) return;
    addToPortfolio({
      ...selectedAsset,
      amount: Number(amount),
      buyPrice: Number(buyPrice)
    });
    setIsAdding(false);
    setSelectedAsset(null);
    setSearchQuery('');
    setAmount('');
    setBuyPrice('');
  };

  const totalValue = portfolio.reduce((acc, item) => acc + item.amount * item.buyPrice, 0);
  const totalCost = portfolio.reduce((acc, item) => acc + item.amount * item.buyPrice, 0);
  const profit = totalValue - totalCost;
  const profitPercent = totalCost > 0 ? (profit / totalCost) * 100 : 0;

  const pieData = portfolio.map(item => ({
    name: item.symbol,
    value: item.amount * item.buyPrice
  }));

  // Simple risk score calculation
  const diversificationScore = Math.min(100, portfolio.length * 10);
  const concentrationRisk = portfolio.length > 0 ? Math.max(...pieData.map(d => d.value / totalValue)) * 100 : 0;
  const riskScore = Math.max(0, Math.min(100, 100 - diversificationScore + concentrationRisk));

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Portfolio</h2>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/simulator')}
            className="flex items-center gap-1.5 text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors rounded-full px-4 py-2"
          >
            <Gamepad2 className="w-4 h-4" />
            Simulator
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded-full p-2"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-lg">
            <h3 className="text-xl font-bold mb-4">Add to Portfolio</h3>

            {!selectedAsset ? (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search asset to add..."
                    value={searchQuery}
                    onChange={handleSearch}
                    className="w-full bg-background border border-border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2">
                  {isSearching ? (
                    <div className="text-center py-4 text-muted-foreground text-sm">Searching...</div>
                  ) : searchResults.map((asset) => (
                    <div
                      key={asset.id}
                      onClick={() => {
                        setSelectedAsset(asset);
                        setBuyPrice(asset.price.toString());
                      }}
                      className="p-3 rounded-xl border border-border hover:bg-muted/50 cursor-pointer flex justify-between items-center"
                    >
                      <div>
                        <div className="font-semibold">{asset.symbol}</div>
                        <div className="text-xs text-muted-foreground">{asset.name}</div>
                      </div>
                      <div className="font-medium">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-border">
                  <div>
                    <div className="font-semibold">{selectedAsset.symbol}</div>
                    <div className="text-xs text-muted-foreground">{selectedAsset.name}</div>
                  </div>
                  <button
                    onClick={() => setSelectedAsset(null)}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Change
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Amount Owned</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Average Buy Price ($)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setIsAdding(false);
                  setSelectedAsset(null);
                  setSearchQuery('');
                }}
                className="flex-1 py-3 font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!selectedAsset || !amount || !buyPrice}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-xl py-3 font-medium"
              >
                Add Asset
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total Value Card */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Wallet className="w-4 h-4" />
              <span className="text-sm font-medium">Total Value</span>
            </div>
            <div className="text-4xl font-bold tracking-tight mb-2">
              ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={cn("flex items-center gap-1 text-sm font-medium", profit >= 0 ? 'text-success' : 'text-destructive')}>
              {profit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>${Math.abs(profit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="opacity-80">({profitPercent.toFixed(2)}%)</span>
            </div>
          </div>
        </div>

        {/* Risk Score Card */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-medium">Risk Score</span>
            </div>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl font-bold tracking-tight">{riskScore.toFixed(0)}</span>
              <span className="text-muted-foreground mb-1">/ 100</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 mt-4">
              <div
                className={cn(
                  "h-2 rounded-full",
                  riskScore < 30 ? "bg-success" : riskScore < 70 ? "bg-yellow-500" : "bg-destructive"
                )}
                style={{ width: `${riskScore}%` }}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-2 flex justify-between">
              <span>Low Risk</span>
              <span>High Risk</span>
            </div>
          </div>
        </div>
      </div>

      {portfolio.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Asset Allocation</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)' }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="font-medium">{entry.name}</span>
                <span className="text-muted-foreground">({((entry.value / totalValue) * 100).toFixed(1)}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-4">Your Assets</h3>
        <div className="space-y-3">
          {portfolio.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed flex flex-col items-center gap-2">
              <Wallet className="w-8 h-8 opacity-50" />
              <p>Your portfolio is empty</p>
              <button
                onClick={() => setIsAdding(true)}
                className="mt-2 text-sm text-primary font-medium hover:underline"
              >
                Add your first asset
              </button>
            </div>
          ) : (
            portfolio.map((item) => {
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
          )}
        </div>
      </div>
    </div>
  );
}

