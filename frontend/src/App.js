import { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import NicheResearch from './pages/NicheResearch';
import ProductIdeas from './pages/ProductIdeas';
import ListingOptimizer from './pages/ListingOptimizer';
import SocialMedia from './pages/SocialMedia';
import StoreTracker from './pages/StoreTracker';
import Resources from './pages/Resources';
import StoreAnalyzer from './pages/StoreAnalyzer';
import QuickStartGuide from './pages/QuickStartGuide';
import Settings from './pages/Settings';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quick-start" element={<QuickStartGuide />} />
          <Route path="/niches" element={<NicheResearch />} />
          <Route path="/products" element={<ProductIdeas />} />
          <Route path="/optimize" element={<ListingOptimizer />} />
          <Route path="/social" element={<SocialMedia />} />
          <Route path="/store" element={<StoreTracker />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/analyzer" element={<StoreAnalyzer />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;