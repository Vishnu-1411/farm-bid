import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CinematicLoader from './components/common/CinematicLoader';
import Home from './pages/Home';
import Auctions from './pages/Auctions';
import AuctionDetail from './pages/AuctionDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerDashboard from './pages/SellerDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Messages from './pages/Messages';
import HowItWorks from './pages/HowItWorks';
import About from './pages/About';
import Settings from './pages/Settings';
import DeliveryDashboard from './pages/DeliveryDashboard';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider, useSocket } from './context/SocketContext';
import { LanguageProvider } from './context/LanguageContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Global live auction toast ticker
function GlobalBidTicker() {
  const { latestGlobalBid } = useSocket();
  const [visible, setVisible] = React.useState(false);

  useEffect(() => {
    if (latestGlobalBid) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 4500);
      return () => clearTimeout(timer);
    }
  }, [latestGlobalBid]);

  if (!visible || !latestGlobalBid) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 bg-forest-950 text-white px-4 py-3 rounded-2xl shadow-2xl border border-forest-800 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300 max-w-sm">
      <div className="w-2.5 h-2.5 rounded-full bg-coral live-pulse shrink-0" />
      <div className="text-xs min-w-0">
        <p className="font-bold text-white truncate">
          New Bid: <span className="text-coral font-black">₹{parseFloat(latestGlobalBid.newBid).toLocaleString('en-IN')}</span>
        </p>
        <p className="text-[11px] text-forest-300 truncate">
          Placed by {latestGlobalBid.bidderName || 'Buyer'} ({latestGlobalBid.totalBids} bids total)
        </p>
      </div>
    </div>
  );
}

function MainLayout() {
  const [loadingComplete, setLoadingComplete] = useState(false);

  useEffect(() => {
    try {
      document.documentElement.style.fontSize = `${localStorage.getItem('farmbid-font-scale') || '100'}%`;
      document.documentElement.dataset.reduceMotion = localStorage.getItem('farmbid-reduced-motion') || 'false';
      document.documentElement.dataset.highContrast = localStorage.getItem('farmbid-high-contrast') || 'false';
    } catch { /* Accessibility defaults remain active if local storage is unavailable. */ }
  }, []);

  return (
    <>
      {!loadingComplete && (
        <CinematicLoader onFinish={() => setLoadingComplete(true)} duration={2600} />
      )}
      <div className="flex min-h-screen w-full min-w-0 max-w-full flex-col overflow-x-clip bg-[#FBF9F5]">
        <ScrollToTop />
        <Navbar />
        <main className="min-w-0 flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auctions" element={<Auctions />} />
            <Route path="/auctions/:id" element={<AuctionDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard/seller" element={<SellerDashboard />} />
            <Route path="/dashboard/buyer" element={<BuyerDashboard />} />
            <Route path="/dashboard/delivery" element={<DeliveryDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <Footer />
        <GlobalBidTicker />
      </div>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
    <AuthProvider>
      <SocketProvider>
        <Router>
          <MainLayout />
        </Router>
      </SocketProvider>
    </AuthProvider>
    </LanguageProvider>
  );
}
