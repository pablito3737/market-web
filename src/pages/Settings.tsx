import { useUIStore } from '../store/useUIStore';
import { Moon, Sun, Monitor, Bell, Shield, HelpCircle, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

export function Settings() {
  const theme = useUIStore(state => state.theme);
  const toggleTheme = useUIStore(state => state.toggleTheme);

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-border bg-muted/30">
            <h3 className="font-semibold flex items-center gap-2">
              <Monitor className="w-5 h-5 text-primary" />
              Appearance
            </h3>
          </div>
          <div className="p-5 flex items-center justify-between">
            <div>
              <div className="font-medium">Dark Mode</div>
              <div className="text-sm text-muted-foreground">Toggle dark theme appearance</div>
            </div>
            <button
              onClick={toggleTheme}
              className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background", theme === 'dark' ? "bg-primary" : "bg-muted")}
            >
              <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform flex items-center justify-center", theme === 'dark' ? "translate-x-6" : "translate-x-1")}>
                {theme === 'dark' ? <Moon className="w-3 h-3 text-primary" /> : <Sun className="w-3 h-3 text-muted-foreground" />}
              </span>
            </button>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-border bg-muted/30">
            <h3 className="font-semibold flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Preferences
            </h3>
          </div>
          <div className="divide-y divide-border">
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div>
                <div className="font-medium">Push Notifications</div>
                <div className="text-sm text-muted-foreground">Receive alerts on your device</div>
              </div>
              <div className="text-sm text-muted-foreground">Enabled</div>
            </div>
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div>
                <div className="font-medium">Default Currency</div>
                <div className="text-sm text-muted-foreground">Base currency for portfolio</div>
              </div>
              <div className="text-sm font-medium">USD ($)</div>
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-border bg-muted/30">
            <h3 className="font-semibold flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Account & Security
            </h3>
          </div>
          <div className="divide-y divide-border">
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="font-medium">Profile Information</div>
            </div>
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="font-medium">Privacy Settings</div>
            </div>
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer text-destructive">
              <div className="font-medium flex items-center gap-2">
                <LogOut className="w-5 h-5" />
                Sign Out
              </div>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-border bg-muted/30">
            <h3 className="font-semibold flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              Support
            </h3>
          </div>
          <div className="divide-y divide-border">
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="font-medium">Help Center</div>
            </div>
            <div className="p-5 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="font-medium">Terms of Service</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
