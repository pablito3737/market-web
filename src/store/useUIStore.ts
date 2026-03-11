import { create } from 'zustand';

interface UIState {
  theme: 'dark' | 'light';
  isMarketOpen: boolean;
  marketStatusMessage: string;
  marketCountdown: string | null;
  
  marketStatus: 'open' | 'closed';
  timeUntilClose: number;
  
  // New granular status
  stocksOpen: boolean;
  cryptoOpen: boolean;
  forexOpen: boolean;
  
  toggleTheme: () => void;
  updateMarketStatus: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'dark',
  isMarketOpen: true,
  marketStatusMessage: 'OPEN',
  marketCountdown: null,
  
  marketStatus: 'closed',
  timeUntilClose: 0,
  stocksOpen: false,
  cryptoOpen: true,
  forexOpen: false,
  
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  
  updateMarketStatus: () => set(() => {
    // Current time in UTC -> Eastern Time approximate calculation
    const now = new Date();
    const etString = now.toLocaleString("en-US", { timeZone: "America/New_York" });
    const etDate = new Date(etString);
    
    const day = etDate.getDay(); // 0 = Sunday, 1 = Monday ... 6 = Saturday
    const hours = etDate.getHours();
    const minutes = etDate.getMinutes();
    
    // 1. Stocks: Mon-Fri 9:30 AM - 4:00 PM ET
    const isStocksOpen = day >= 1 && day <= 5 && 
                         (hours > 9 || (hours === 9 && minutes >= 30)) && 
                         hours < 16;
    
    // 2. Crypto: 24/7
    const isCryptoOpen = true;
    
    // 3. Forex: Sun 5:00 PM ET - Fri 5:00 PM ET
    let isForexOpen = false;
    if (day === 0) { // Sunday
      isForexOpen = hours >= 17;
    } else if (day >= 1 && day <= 4) { // Mon-Thu
      isForexOpen = true;
    } else if (day === 5) { // Friday
      isForexOpen = hours < 17;
    }
    
    let timeUntilClose = 0;
    if (isStocksOpen) {
      const closeTime = new Date(etDate);
      closeTime.setHours(16, 0, 0, 0);
      timeUntilClose = closeTime.getTime() - etDate.getTime();
    }
    
    return {
      stocksOpen: isStocksOpen,
      cryptoOpen: isCryptoOpen,
      forexOpen: isForexOpen,
      marketStatus: isStocksOpen ? 'open' : 'closed',
      timeUntilClose,
      isMarketOpen: isStocksOpen,
      marketStatusMessage: isStocksOpen ? 'OPEN' : 'CLOSED'
    };
  }),
}));
