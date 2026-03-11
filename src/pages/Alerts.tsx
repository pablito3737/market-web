import { useState } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import { Alert } from '../types';
import { Bell, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../lib/utils';

export function Alerts() {
  const alerts = useMarketStore(state => state.alerts);
  const addAlert = useMarketStore(state => state.addAlert);
  const removeAlert = useMarketStore(state => state.removeAlert);
  const toggleAlert = useMarketStore(state => state.toggleAlert);
  const [isAdding, setIsAdding] = useState(false);
  const [newAlert, setNewAlert] = useState<Partial<Alert>>({
    condition: 'above',
    targetPrice: 0,
    symbol: ''
  });

  const handleAddAlert = () => {
    if (!newAlert.symbol || !newAlert.targetPrice) return;
    
    addAlert({
      id: Math.random().toString(36).substr(2, 9),
      assetId: newAlert.symbol.toLowerCase(),
      symbol: newAlert.symbol.toUpperCase(),
      targetPrice: Number(newAlert.targetPrice),
      condition: newAlert.condition as 'above' | 'below',
      active: true
    });
    
    setIsAdding(false);
    setNewAlert({ condition: 'above', targetPrice: 0, symbol: '' });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Alerts</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded-full p-2"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {isAdding && (
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-lg font-semibold">New Price Alert</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Asset Symbol</label>
              <input
                type="text"
                placeholder="e.g. BTC, AAPL"
                value={newAlert.symbol}
                onChange={(e) => setNewAlert({ ...newAlert, symbol: e.target.value })}
                className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Condition</label>
              <select
                value={newAlert.condition}
                onChange={(e) => setNewAlert({ ...newAlert, condition: e.target.value as 'above' | 'below' })}
                className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="above">Goes Above</option>
                <option value="below">Goes Below</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Target Price ($)</label>
              <input
                type="number"
                placeholder="0.00"
                value={newAlert.targetPrice || ''}
                onChange={(e) => setNewAlert({ ...newAlert, targetPrice: Number(e.target.value) })}
                className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAlert}
              disabled={!newAlert.symbol || !newAlert.targetPrice}
              className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-xl px-6 py-2 text-sm font-medium"
            >
              Save Alert
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {alerts.length === 0 && !isAdding ? (
          <div className="text-center py-8 text-muted-foreground bg-muted/50 rounded-xl border border-border border-dashed flex flex-col items-center gap-2">
            <Bell className="w-8 h-8 opacity-50" />
            <p>No active alerts</p>
            <button 
              onClick={() => setIsAdding(true)}
              className="mt-2 text-sm text-primary font-medium hover:underline"
            >
              Create your first alert
            </button>
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className={cn("bg-card border rounded-xl p-4 flex items-center justify-between transition-colors", alert.active ? "border-primary/50 shadow-sm" : "border-border opacity-60")}>
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold", alert.condition === 'above' ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                  {alert.condition === 'above' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-semibold text-lg">{alert.symbol}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    Price goes {alert.condition} <span className="font-medium text-foreground">${alert.targetPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleAlert(alert.id)}
                  className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background", alert.active ? "bg-primary" : "bg-muted")}
                >
                  <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform", alert.active ? "translate-x-6" : "translate-x-1")} />
                </button>
                <button
                  onClick={() => removeAlert(alert.id)}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-full hover:bg-destructive/10"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
