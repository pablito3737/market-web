import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { Markets } from './pages/Markets';
import { Watchlist } from './pages/Watchlist';
import { Portfolio } from './pages/Portfolio';
import { Simulator } from './pages/Simulator';
import { AIAnalysis } from './pages/AIAnalysis';
import { Alerts } from './pages/Alerts';
import { Settings } from './pages/Settings';
import { AssetDetails } from './pages/AssetDetails';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="markets" element={<Markets />} />
          <Route path="markets/:id" element={<AssetDetails />} />
          <Route path="watchlist" element={<Watchlist />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="simulator" element={<Simulator />} />
          <Route path="ai" element={<AIAnalysis />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
