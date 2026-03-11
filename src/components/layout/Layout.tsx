import { Outlet, NavLink } from 'react-router-dom';
import { Home, LineChart, PieChart, Star, Brain, Bell, Settings } from 'lucide-react';
import { MarketStatusBanner } from './MarketStatusBanner';
import { useUIStore } from '../../store/useUIStore';
import { useEffect } from 'react';
import { cn } from '../../lib/utils';

export function Layout() {
  const theme = useUIStore(state => state.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/markets', icon: LineChart, label: 'Markets' },
    { to: '/portfolio', icon: PieChart, label: 'Portfolio' },
    { to: '/watchlist', icon: Star, label: 'Watchlist' },
    { to: '/ai', icon: Brain, label: 'AI' },
  ];

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            M
          </div>
          <h1 className="text-xl font-bold tracking-tight">MarketPulse</h1>
        </div>
        <div className="flex items-center gap-3">
          <NavLink to="/alerts" className={({ isActive }) => cn("p-2 rounded-full hover:bg-muted transition-colors", isActive && "bg-muted text-primary")}>
            <Bell className="w-5 h-5" />
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => cn("p-2 rounded-full hover:bg-muted transition-colors", isActive && "bg-muted text-primary")}>
            <Settings className="w-5 h-5" />
          </NavLink>
        </div>
      </header>

      <MarketStatusBanner />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <div className="max-w-7xl mx-auto p-4 h-full">
          <Outlet />
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card/95 backdrop-blur-md pb-safe z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center w-[20%] h-full space-y-1 transition-colors relative",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("w-[22px] h-[22px]", isActive && "fill-primary/20")} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {isActive && (
                    <span className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-[2px] bg-primary rounded-b-full"></span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Side Navigation (Desktop) - Optional, but good for responsive */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card fixed left-0 top-[61px] bottom-0 z-10 pt-10">
        <div className="flex-1 py-6 px-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-colors font-medium",
                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </aside>
      
      {/* Desktop Main Content Wrapper Adjustment */}
      <style>{`
        @media (min-width: 768px) {
          main {
            margin-left: 16rem; /* 64 * 0.25rem = 256px */
            height: calc(100vh - 61px - 29px); /* header + banner approx */
          }
        }
      `}</style>
    </div>
  );
}
