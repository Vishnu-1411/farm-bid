import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Gavel,
  ShieldCheck,
  TrendingUp,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Flame,
  Award,
  Clock,
  MapPin,
  Star,
  ChevronDown,
  Layers,
  Leaf,
  Beef,
  Truck
} from 'lucide-react';
import AuctionCard from '../components/common/AuctionCard';
import BidModal from '../components/common/BidModal';
import api from '../services/api';

export default function Home() {
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [featuredListings, setFeaturedListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [platformStats, setPlatformStats] = useState(null);
  const [featuredFarmers, setFeaturedFarmers] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [activeWorkTab, setActiveWorkTab] = useState('sellers');
  const [featuredFilter, setFeaturedFilter] = useState('all');
  const [openFaq, setOpenFaq] = useState(null);
  const [selectedBidListing, setSelectedBidListing] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const [liveRes, featuredRes, catRes, statsRes] = await Promise.all([
        api.get('/listings?status=live&limit=6'),
        api.get('/listings?limit=8'),
        api.get('/listings/categories'),
        api.get('/stats')
      ]);

      setLiveAuctions(liveRes.data.listings || []);
      setFeaturedListings(featuredRes.data.listings || []);
      setCategories(catRes.data.categories || []);
      setPlatformStats(statsRes.data.stats || null);
      setFeaturedFarmers(statsRes.data.featuredFarmers || []);
      setTestimonials(statsRes.data.testimonials || []);
    } catch (err) {
      console.error('Error fetching home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredFeatured = featuredListings.filter(item => {
    if (featuredFilter === 'all') return true;
    return item.type === featuredFilter;
  });

  const faqs = [
    {
      q: 'How does real-time bidding work on FarmBid?',
      a: 'Bids on FarmBid are recorded and broadcast in real time using WebSocket infrastructure. When a buyer submits a bid higher than the current price plus minimum increment, the auction price instantly updates across all viewers. An anti-sniping extension adds 2 minutes to the countdown if a bid is placed in the final moments, guaranteeing fair competition.'
    },
    {
      q: 'How do I register as a verified farmer or livestock producer?',
      a: 'Register as a seller and submit your farm details, livestock health records, or organic certification through your Seller Dashboard. Our team reviews your documents before awarding a verified badge.'
    },
    {
      q: 'Are sellers allowed to bid on their own listings?',
      a: 'Strictly prohibited. FarmBid implements server-side identity validation preventing sellers or related accounts from bidding on their own listings, ensuring 100% price integrity and transparent auctions.'
    },
    {
      q: 'How are payments and financial transactions secured?',
      a: 'When an auction concludes, winning funds are deposited into secure escrow. Funds are only disbursed to the seller once the buyer inspects and confirms receipt of the livestock or farm produce.'
    },
    {
      q: 'How is livestock transportation and delivery arranged?',
      a: 'Buyers and sellers communicate directly through the built-in FarmBid messaging portal upon auction completion. Most sellers provide verified climate-controlled livestock freight options or coordinate regional farm staging pickups.'
    },
    {
      q: 'What occurs if an item arrives damaged or not as described?',
      a: 'Our Escrow Protection allows buyers to submit a dispute within 48 hours of delivery. In cases where health disclosures or produce quality diverge substantially from the listing, funds remain held in escrow while compliance resolves or refunds the transaction.'
    }
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative overflow-hidden bg-forest-950 text-white min-h-[640px] flex items-center">
        {/* Cinematic Background Image with Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=2000&q=85"
            alt="Agricultural Pastoral Landscape"
            className="w-full h-full object-cover opacity-35 scale-105 transform animate-pulse-subtle"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-black/40" />
        </div>

        <div className="relative z-10 w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-28">
          <div className="w-full min-w-0 max-w-3xl space-y-6">
            {/* Tagline Badge */}
            <div className="flex w-fit max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 px-3 sm:px-4 py-2 rounded-2xl sm:rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold tracking-wide text-forest-100">
              <span className="w-2 h-2 shrink-0 rounded-full bg-fresh animate-ping" />
              <span className="min-w-0 whitespace-normal">Tamil Nadu's First Live Agricultural Auction Engine</span>
              <span className="text-white/40">•</span>
              <span className="min-w-0 whitespace-normal text-coral font-bold">100% Direct Farmer Payout</span>
            </div>

            {/* Main Headline */}
            <h1 className="w-full min-w-0 max-w-full break-words text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight leading-[1.1] text-white">
              From Farm to Market. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#88c980] via-[#E2583E] to-[#F5F1E8]">
                நேரடி விவசாய ஏலம்.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="w-full min-w-0 max-w-2xl break-words text-base sm:text-lg text-forest-100/90 leading-relaxed font-normal">
              Direct live bidding for Tamil Nadu's native Kangayam bulls, Mecheri sheep, country chickens (Naatu Kozhi), GI Tagged Salem mangoes, Dindigul Sirumalai bananas, and Cauvery Delta Seeraga Samba rice. Zero broker commissions.
            </p>

            {/* Call to Actions */}
            <div className="flex w-full min-w-0 flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <Link
                to="/auctions?status=live"
                className="w-full min-w-0 sm:w-auto sm:max-w-full px-5 sm:px-8 py-4 rounded-2xl text-sm font-bold bg-coral hover:bg-coral-hover text-white shadow-lg shadow-coral/30 hover:shadow-coral/50 transition-all flex items-center justify-center gap-2 text-center group active:scale-95"
              >
                <Gavel className="w-4 h-4 transition-transform group-hover:rotate-12" />
                <span className="min-w-0 whitespace-normal">Explore Live Tamil Nadu Auctions</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/register?role=seller"
                className="w-full min-w-0 sm:w-auto sm:max-w-full px-5 sm:px-8 py-4 rounded-2xl text-sm font-bold bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 transition-all flex items-center justify-center gap-2 text-center active:scale-95"
              >
                <Leaf className="w-4 h-4 text-fresh-light" />
                <span className="min-w-0 whitespace-normal">Start Selling Produce & Livestock</span>
              </Link>
            </div>

            {/* Live Ticker Bar */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-2xl sm:text-3xl font-display font-black text-white">
                  {platformStats?.activeAuctions || 12}
                </span>
                <span className="block text-xs text-forest-300 font-medium">Active Live Auctions</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-display font-black text-fresh-light">
                  {platformStats?.registeredFarmers || '150+'}
                </span>
                <span className="block text-xs text-forest-300 font-medium">Tamil Nadu Farms</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-display font-black text-white">
                  ₹{platformStats ? (Math.round(platformStats.totalTradedVolume / 1000) + 'k+') : '₹12.5L+'}
                </span>
                <span className="block text-xs text-forest-300 font-medium">Escrow Volume</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-display font-black text-coral">
                  100%
                </span>
                <span className="block text-xs text-forest-300 font-medium">Direct Producer Pay</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE AUCTIONS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-coral uppercase tracking-wider mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-coral live-pulse" />
              <span>Real-Time Bidding Floor</span>
            </div>
            <h2 className="text-3xl font-display font-extrabold text-forest-900">
              Active Live Auctions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live bids updating every second. Place bids with automatic anti-sniping protection.
            </p>
          </div>

          <Link
            to="/auctions?status=live"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 hover:text-fresh transition-colors"
          >
            <span>View All Live Auctions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-96 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : liveAuctions.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-forest-900/10 p-8 space-y-3">
            <Clock className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="font-display font-bold text-lg text-forest-900">No active live auctions right now</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Check out upcoming auctions or list your own livestock and farm crops to start receiving bids.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveAuctions.map((listing) => (
              <AuctionCard
                key={listing.id}
                listing={listing}
                onQuickBid={(item) => setSelectedBidListing(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. EXPLORE CATEGORIES */}
      <section className="bg-cream-light py-16 border-y border-forest-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-fresh">
              Agricultural Catalog
            </span>
            <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
              Explore Available Categories
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Browse champion livestock genetics and freshly picked crops straight from local and regional farmers.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/auctions?category=${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-forest-900 shadow-premium hover:shadow-card-hover transition-all duration-300 flex flex-col justify-end p-4 border border-forest-900/10"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="relative z-10 space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-fresh-light block">
                    {cat.type}
                  </span>
                  <h3 className="font-display font-bold text-sm text-white group-hover:text-fresh-light transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-white/70 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Browse</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-earth">
              Hand-Picked Auctions
            </span>
            <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
              Featured Produce & Livestock
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-2xl">
            <button
              onClick={() => setFeaturedFilter('all')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                featuredFilter === 'all'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-forest-900'
              }`}
            >
              All Listings
            </button>
            <button
              onClick={() => setFeaturedFilter('livestock')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                featuredFilter === 'livestock'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-forest-900'
              }`}
            >
              Livestock Only
            </button>
            <button
              onClick={() => setFeaturedFilter('produce')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                featuredFilter === 'produce'
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-forest-900'
              }`}
            >
              Fresh Produce
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredFeatured.slice(0, 8).map((listing) => (
            <AuctionCard
              key={listing.id}
              listing={listing}
              onQuickBid={(item) => setSelectedBidListing(item)}
            />
          ))}
        </div>
      </section>

      {/* 5. HOW FARMBID WORKS (INTERACTIVE SELLERS VS BUYERS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="relative z-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-fresh-light">
                Transparent Agricultural Trading
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white mt-1">
                How FarmBid Works
              </h2>
              <p className="text-xs sm:text-sm text-forest-200 mt-2">
                Designed to eliminate needless middlemen and return pricing power directly to producers.
              </p>

              {/* Toggle Switch */}
              <div className="inline-flex items-center p-1 bg-forest-950/70 border border-white/10 rounded-2xl mt-6">
                <button
                  onClick={() => setActiveWorkTab('sellers')}
                  className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeWorkTab === 'sellers'
                      ? 'bg-fresh text-white shadow-md'
                      : 'text-forest-200 hover:text-white'
                  }`}
                >
                  For Sellers & Farmers
                </button>
                <button
                  onClick={() => setActiveWorkTab('buyers')}
                  className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeWorkTab === 'buyers'
                      ? 'bg-fresh text-white shadow-md'
                      : 'text-forest-200 hover:text-white'
                  }`}
                >
                  For Buyers & Wholesalers
                </button>
              </div>
            </div>

            {/* Steps Container */}
            {activeWorkTab === 'sellers' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-fresh/20 border border-fresh/30 text-fresh-light flex items-center justify-center font-display font-black text-xl mb-4">
                    1
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Register and Verify Farm
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Set up your farm profile, provide veterinary premises documentation or organic certification, and obtain our verified seller badge to establish trust with nationwide buyers.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-fresh/20 border border-fresh/30 text-fresh-light flex items-center justify-center font-display font-black text-xl mb-4">
                    2
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Upload Products or Livestock
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Upload high-resolution media, specify pedigree EPDs, vaccination records, harvest dates, and set your starting reserve prices and minimum bid increments with custom auction durations.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-fresh/20 border border-fresh/30 text-fresh-light flex items-center justify-center font-display font-black text-xl mb-4">
                    3
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Receive Bids & Settle via Escrow
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Watch incoming bids in real time. When the auction concludes, winning payment is locked in secure escrow, ensuring guaranteed direct producer payout upon dispatch.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-coral/20 border border-coral/30 text-coral flex items-center justify-center font-display font-black text-xl mb-4">
                    1
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Explore Verified Listings
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Filter purebred cattle, sheep, goats, poultry, and bulk organic crops by location, health history, harvest timing, and current bid levels.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-coral/20 border border-coral/30 text-coral flex items-center justify-center font-display font-black text-xl mb-4">
                    2
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Participate in Live Bidding
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Place bids instantly with transparent increment verification and live countdown synchronization. Get real-time outbid notifications if competition increases.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative group hover:bg-white/10 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-coral/20 border border-coral/30 text-coral flex items-center justify-center font-display font-black text-xl mb-4">
                    3
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Win & Track Delivery
                  </h3>
                  <p className="text-xs text-forest-200 leading-relaxed">
                    Win the auction, confirm freight coordination with the producer, and monitor delivery stages with complete escrow satisfaction guarantees.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE FARMBID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
            Platform Advantages
          </span>
          <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
            Why Choose FarmBid?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            The trusted bridge between independent producers and commercial buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-fresh/10 text-fresh flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Direct Producer Connections</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              No dealers, middlemen, or distributor markups taking 30-50% off farm gate receipts.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-coral/10 text-coral flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Transparent Real-Time Bidding</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full visibility into competing bids, time remaining, and verified bidder identities with zero secret reserve tricks.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Verified Sellers & Health Audits</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every seller undergoes credential validation. Veterinary records and harvest dates are mandated before publishing.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-fresh/10 text-fresh flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Peak Freshness & Superior Genetics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Produce is harvested directly around auction conclusion. Livestock carries documented pedigrees and vaccination logs.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Competitive Market Pricing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dynamic auctions uncover true market value, ensuring fair compensation for farmers and cost efficiency for buyers.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-forest-900/10 shadow-premium space-y-3">
            <div className="w-10 h-10 rounded-xl bg-forest-900/10 text-forest-900 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-forest-900">Escrow & Freight Safeguards</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Funds are held securely in escrow until buyer verification. Direct messaging coordinates transport effortlessly.
            </p>
          </div>
        </div>
      </section>

      {/* 7. FEATURED FARMERS */}
      <section className="bg-cream-light py-16 border-y border-forest-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-fresh">
              Ranches & Orchards
            </span>
            <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
              Featured Verified Producers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Meet the generational ranchers and dedicated organic growers behind FarmBid listings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFarmers.slice(0, 4).map((farmer) => (
              <div
                key={farmer.id}
                className="bg-white rounded-2xl p-6 border border-forest-900/10 shadow-premium flex flex-col items-center text-center space-y-3 hover:shadow-card-hover transition-all"
              >
                <div className="relative">
                  <img
                    src={farmer.avatar}
                    alt={farmer.name}
                    className="w-20 h-20 rounded-full object-cover border-2 border-forest-900/20"
                  />
                  {farmer.is_verified && (
                    <span className="absolute bottom-0 right-0 p-1 bg-fresh text-white rounded-full shadow-sm" title="Verified Farm">
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-display font-bold text-base text-forest-900">{farmer.name}</h3>
                  <p className="text-xs font-semibold text-fresh-dark">{farmer.farm_name || 'Independent Producer'}</p>
                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-earth shrink-0" />
                    {farmer.location}
                  </p>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {farmer.bio}
                </p>

                <div className="pt-2 border-t border-gray-100 w-full flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-semibold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {parseFloat(farmer.rating).toFixed(1)} ({farmer.review_count})
                  </span>
                  <Link
                    to={`/auctions?sellerId=${farmer.id}`}
                    className="text-xs font-bold text-forest-900 hover:text-fresh"
                  >
                    View Auctions &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-earth">
            Real Stories
          </span>
          <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
            Trusted by Farmers and Wholesale Buyers
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Read direct experiences from producers and buyers trading on FarmBid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-6 bg-white rounded-3xl border border-forest-900/10 shadow-premium space-y-4 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                  "{t.comment}"
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2.5">
                  <img
                    src={t.buyer_avatar || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80'}
                    alt={t.buyer_name}
                    className="w-10 h-10 rounded-full object-cover border border-forest-900/10"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-forest-900">{t.buyer_name}</h4>
                    <span className="text-[11px] text-slate-500">{t.buyer_location || 'Verified Buyer'}</span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-fresh bg-fresh-muted/60 px-2 py-1 rounded-full">
                  Purchased from {t.seller_farm || t.seller_name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. REAL-TIME STATISTICS SECTION (DATABASE VALUES) */}
      <section className="bg-forest-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-fresh-light">
              Live Database Verification
            </span>
            <h2 className="text-3xl font-display font-extrabold text-white mt-1">
              Platform Trading Metrics
            </h2>
            <p className="text-xs text-forest-200 mt-1">
              Queried directly from live database transactions and verified producer listings.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800">
              <span className="text-3xl sm:text-4xl font-display font-black text-fresh-light block">
                {platformStats?.registeredFarmers || 0}
              </span>
              <span className="text-xs uppercase font-bold tracking-wider text-forest-200 mt-1 block">
                Registered Farmers
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800">
              <span className="text-3xl sm:text-4xl font-display font-black text-white block">
                {platformStats?.activeAuctions || 0}
              </span>
              <span className="text-xs uppercase font-bold tracking-wider text-forest-200 mt-1 block">
                Active Live Auctions
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800">
              <span className="text-3xl sm:text-4xl font-display font-black text-coral block">
                {platformStats?.successfulTransactions || 0}
              </span>
              <span className="text-xs uppercase font-bold tracking-wider text-forest-200 mt-1 block">
                Successful Transactions
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-forest-900/60 border border-forest-800">
              <span className="text-3xl sm:text-4xl font-display font-black text-amber-400 block">
                {platformStats?.availableCategories || 6}
              </span>
              <span className="text-xs uppercase font-bold tracking-wider text-forest-200 mt-1 block">
                Active Categories
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
            Common Questions
          </span>
          <h2 className="text-3xl font-display font-extrabold text-forest-900 mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Everything you need to know about agricultural auctions, bidding, and verification.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-forest-900/10 overflow-hidden shadow-sm transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm text-forest-900 hover:text-fresh transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-forest-700 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-gray-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Bid Modal */}
      {selectedBidListing && (
        <BidModal
          listing={selectedBidListing}
          isOpen={!!selectedBidListing}
          onClose={() => setSelectedBidListing(null)}
          onSuccess={() => fetchHomeData()}
        />
      )}
    </div>
  );
}
