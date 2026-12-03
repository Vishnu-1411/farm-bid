import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Layers,
  Leaf,
  Beef,
  Clock,
  MapPin,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import AuctionCard from '../components/common/AuctionCard';
import BidModal from '../components/common/BidModal';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export default function Auctions() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedBidListing, setSelectedBidListing] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filters state from query parameters or defaults
  const typeFilter = searchParams.get('type') || 'all';
  const categoryFilter = searchParams.get('category') || 'all';
  const statusFilter = searchParams.get('status') || 'all';
  const sortFilter = searchParams.get('sort') || 'ending_soon';
  const searchQuery = searchParams.get('search') || '';
  const sellerId = searchParams.get('sellerId') || '';

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [locationFilter, setLocationFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const { socket } = useSocket();

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchListings();
  }, [typeFilter, categoryFilter, statusFilter, sortFilter, searchQuery, sellerId, locationFilter, minPrice, maxPrice]);

  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.VITE_SOCKET_URL) return undefined;
    const timer = window.setInterval(() => fetchListings(), 20000);
    return () => window.clearInterval(timer);
  }, [typeFilter, categoryFilter, statusFilter, sortFilter, searchQuery, sellerId, locationFilter, minPrice, maxPrice]);

  // Listen for real-time global bids
  useEffect(() => {
    if (!socket) return;

    const handleGlobalBid = (data) => {
      setListings((prev) =>
        prev.map((item) => {
          if (item.id === data.listingId) {
            return {
              ...item,
              current_bid: data.newBid,
              total_bids: data.totalBids,
              end_time: data.endTime
            };
          }
          return item;
        })
      );
    };

    socket.on('global_bid_ticker', handleGlobalBid);
    return () => socket.off('global_bid_ticker', handleGlobalBid);
  }, [socket]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/listings/categories');
      setCategories(res.data.categories || []);
    } catch (e) {
      console.error('Failed to fetch categories:', e);
    }
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (typeFilter && typeFilter !== 'all') params.append('type', typeFilter);
      if (categoryFilter && categoryFilter !== 'all') params.append('category', categoryFilter);
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      if (sortFilter) params.append('sort', sortFilter);
      if (searchQuery) params.append('search', searchQuery);
      if (sellerId) params.append('sellerId', sellerId);
      if (locationFilter) params.append('location', locationFilter);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const res = await api.get(`/listings?${params.toString()}`);
      setListings(res.data.listings || []);
      setTotalCount(res.data.total || 0);
    } catch (err) {
      console.error('Failed to fetch listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', localSearch.trim());
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setLocalSearch('');
    setLocationFilter('');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-forest-950 via-forest-900 to-forest-800 text-white rounded-3xl p-6 sm:p-10 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-fresh-light border border-white/15 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Verified Agricultural Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
            Agricultural Auction Floor
          </h1>
          <p className="text-xs sm:text-sm text-forest-200 mt-1 max-w-xl">
            Participate in live bidding on certified breeding bulls, sheep, goats, poultry, and freshly harvested farm crops.
          </p>
        </div>

        {/* Search inside banner */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by breed, crop variety, or location..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-10 pr-24 py-3 bg-white text-forest-900 rounded-2xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fresh shadow-lg"
          />
          <Search className="w-4 h-4 text-forest-800 absolute left-3.5 top-3.5" />
          <button
            type="submit"
            className="absolute right-2 top-2 px-4 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Main Grid: Sidebar Filters + Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block bg-white rounded-2xl border border-forest-900/10 p-5 shadow-premium space-y-6 sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="font-display font-bold text-sm text-forest-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-forest-700" />
              Filter Auctions
            </span>
            <button
              onClick={clearAllFilters}
              className="text-xs text-coral hover:underline font-semibold"
            >
              Reset All
            </button>
          </div>

          {/* Type Filter (Livestock vs Produce) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
              Produce / Livestock
            </label>
            <div className="flex flex-col gap-1">
              {[
                { label: 'All Categories', value: 'all' },
                { label: 'Livestock Only', value: 'livestock' },
                { label: 'Fresh Produce Only', value: 'produce' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateParam('type', opt.value)}
                  className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    typeFilter === opt.value
                      ? 'bg-forest-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-forest-50 hover:text-forest-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Auction Status */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
              Auction Status
            </label>
            <div className="flex flex-col gap-1">
              {[
                { label: 'All Statuses', value: 'all' },
                { label: 'Live Bidding Now', value: 'live' },
                { label: 'Upcoming Soon', value: 'upcoming' },
                { label: 'Recently Completed', value: 'completed' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => updateParam('status', opt.value)}
                  className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    statusFilter === opt.value
                      ? 'bg-coral text-white shadow-sm'
                      : 'text-slate-600 hover:bg-coral-light/50 hover:text-coral'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Specific Category */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
              Categories
            </label>
            <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
              <button
                onClick={() => updateParam('category', 'all')}
                className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  categoryFilter === 'all'
                    ? 'bg-fresh text-white'
                    : 'text-slate-600 hover:bg-fresh-muted/60'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateParam('category', cat.slug)}
                  className={`text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    categoryFilter === cat.slug
                      ? 'bg-fresh text-white'
                      : 'text-slate-600 hover:bg-fresh-muted/60'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
              Price Range (₹ INR)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full p-2 bg-forest-50/70 border border-forest-900/10 rounded-xl text-xs text-forest-900"
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full p-2 bg-forest-50/70 border border-forest-900/10 rounded-xl text-xs text-forest-900"
              />
            </div>
          </div>

          {/* Location Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
              Location / State
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. Coimbatore, Madurai..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-forest-50/70 border border-forest-900/10 rounded-xl text-xs text-forest-900"
              />
              <MapPin className="w-3.5 h-3.5 text-forest-700 absolute left-2.5 top-2.5" />
            </div>
          </div>
        </aside>

        {/* LISTINGS DISPLAY & SORTING */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar: Count, Sort Dropdown & Mobile Filter Trigger */}
          <div className="bg-white rounded-2xl p-4 border border-forest-900/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden px-3 py-1.5 rounded-xl border border-forest-900/15 bg-forest-50 text-xs font-bold text-forest-900 flex items-center gap-1.5"
              >
                <Filter className="w-3.5 h-3.5" />
                Filters
              </button>
              <span className="text-xs font-semibold text-slate-600">
                Showing <strong className="text-forest-900">{listings.length}</strong> of{' '}
                <strong className="text-forest-900">{totalCount}</strong> auctions
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" />
                Sort:
              </span>
              <select
                value={sortFilter}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="px-3 py-1.5 text-xs font-bold text-forest-900 bg-forest-50 border border-forest-900/10 rounded-xl focus:outline-none focus:ring-1 focus:ring-fresh cursor-pointer"
              >
                <option value="ending_soon">Ending Soonest</option>
                <option value="highest_bid">Highest Bid Price</option>
                <option value="lowest_bid">Lowest Starting Bid</option>
                <option value="most_bids">Most Popular (Bids)</option>
                <option value="newest">Recently Listed</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(typeFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-slate-400 font-medium">Applied:</span>
              {typeFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-forest-100 text-forest-900">
                  Type: {typeFilter}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => updateParam('type', 'all')} />
                </span>
              )}
              {categoryFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-fresh-muted text-fresh-dark">
                  Category: {categoryFilter}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => updateParam('category', 'all')} />
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-coral-light text-coral">
                  Status: {statusFilter}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => updateParam('status', 'all')} />
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-800">
                  Search: "{searchQuery}"
                  <X className="w-3 h-3 cursor-pointer" onClick={() => updateParam('search', '')} />
                </span>
              )}
            </div>
          )}

          {/* Grid Output */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-forest-900/10 space-y-4 shadow-sm">
              <Clock className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-display font-bold text-xl text-forest-900">
                No matching auction listings found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try widening your price filters, selecting a different agricultural category, or clearing your search keywords.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-forest-900 hover:bg-forest-800 shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <AuctionCard
                  key={item.id}
                  listing={item}
                  onQuickBid={(listing) => setSelectedBidListing(listing)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Bid Modal */}
      {selectedBidListing && (
        <BidModal
          listing={selectedBidListing}
          isOpen={!!selectedBidListing}
          onClose={() => setSelectedBidListing(null)}
          onSuccess={() => fetchListings()}
        />
      )}
    </div>
  );
}
