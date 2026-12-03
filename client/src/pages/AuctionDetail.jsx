import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Gavel,
  ShieldCheck,
  Heart,
  Share2,
  MapPin,
  Star,
  Users,
  CheckCircle,
  Truck,
  MessageSquare,
  AlertTriangle,
  Award,
  Calendar,
  Layers,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import CountdownTimer from '../components/common/CountdownTimer';
import BidModal from '../components/common/BidModal';
import BargainOfferModal from '../components/common/BargainOfferModal';
import MessageModal from '../components/common/MessageModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import FarmLocationMap from '../components/common/FarmLocationMap';
import SaleReadinessChecklist from '../components/common/SaleReadinessChecklist';

export default function AuctionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { socket, joinAuction, leaveAuction } = useSocket();

  const [listing, setListing] = useState(null);
  const [bids, setBids] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [bidModalOpen, setBidModalOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [relatedListings, setRelatedListings] = useState([]);

  useEffect(() => {
    fetchListing();
    joinAuction(id);

    const pollTimer = (!import.meta.env.DEV && !import.meta.env.VITE_SOCKET_URL)
      ? window.setInterval(() => fetchListing(true), 15000)
      : null;

    return () => {
      if (pollTimer) window.clearInterval(pollTimer);
      leaveAuction(id);
    };
  }, [id]);

  // Real-time socket events for this specific auction
  useEffect(() => {
    if (!socket) return;

    const handleBidUpdate = (data) => {
      if (data.listingId === parseInt(id, 10)) {
        setListing(prev => prev ? {
          ...prev,
          current_bid: data.newBid,
          total_bids: data.totalBids,
          end_time: data.endTime
        } : null);

        // Prepend new bid to history
        setBids(prev => [
          {
            id: Date.now(),
            amount: data.newBid,
            created_at: data.createdAt,
            bidder_name: data.bidderName,
            bidder_id: data.bidderId
          },
          ...prev
        ]);
      }
    };

    const handleAuctionConcluded = (data) => {
      if (data.listingId === parseInt(id, 10)) {
        setListing(prev => prev ? {
          ...prev,
          status: 'completed',
          winner_id: data.winnerId,
          winner_name: data.winnerName
        } : null);
      }
    };

    socket.on('bid_update', handleBidUpdate);
    socket.on('auction_concluded', handleAuctionConcluded);

    return () => {
      socket.off('bid_update', handleBidUpdate);
      socket.off('auction_concluded', handleAuctionConcluded);
    };
  }, [socket, id]);

  const fetchListing = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      setError(null);
      const res = await api.get(`/listings/${id}`);
      setListing(res.data.listing);
      setBids(res.data.listing.bids || []);

      // Fetch related
      if (res.data.listing.category_id) {
        const relatedRes = await api.get(`/listings?category=${res.data.listing.category_slug}&limit=3`);
        setRelatedListings(relatedRes.data.listings.filter(l => l.id !== parseInt(id, 10)));
      }
    } catch (err) {
      console.error('Failed to load listing:', err);
      setError('Auction listing could not be found or has expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post(`/wishlist/toggle/${id}`);
      setIsSaved(res.data.saved);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="animate-spin w-10 h-10 border-4 border-fresh border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Connecting to live auction engine...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-display font-bold text-forest-900">Listing Not Available</h2>
        <p className="text-xs text-slate-500">{error || 'This listing does not exist.'}</p>
        <Link
          to="/auctions"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-forest-900 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Live Auctions
        </Link>
      </div>
    );
  }

  // Parse images safely
  let images = [];
  try {
    images = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
  } catch (e) {
    images = [];
  }
  if (!images || images.length === 0) {
    images = ['https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=1200&q=80'];
  }

  const isLive = listing.status === 'live';
  const isUpcoming = listing.status === 'upcoming';
  const isCompleted = listing.status === 'completed';
  const currentBid = parseFloat(listing.current_bid || listing.starting_price);
  const increment = parseFloat(listing.bid_increment || 25);
  const sellerFloor = parseFloat(listing.reserve_price || listing.starting_price);
  const minRequiredBid = listing.total_bids === 0
    ? Math.max(parseFloat(listing.starting_price), sellerFloor)
    : Math.max(Math.round((currentBid + increment) * 100) / 100, sellerFloor);

  const isSellerOwner = user?.id === listing.seller_id;
  const isWinning = user && bids.length > 0 && bids[0].bidder_id === user.id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-forest-900">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/auctions" className="hover:text-forest-900">Auctions</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/auctions?category=${listing.category_slug}`} className="hover:text-forest-900 capitalize">
          {listing.category_name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-forest-900 truncate max-w-xs">{listing.title}</span>
      </nav>

      {/* Main Grid: Gallery & Details on Left, Live Auction Console on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Gallery + Attributes (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Gallery Container */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-forest-950 shadow-premium border border-forest-900/10">
              <img
                src={images[activeImageIndex]}
                alt={listing.title}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {/* Status Badges Overlay */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                {isLive && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-coral text-white shadow-md">
                    <span className="w-2 h-2 rounded-full bg-white live-pulse" />
                    LIVE AUCTION
                  </span>
                )}
                {isUpcoming && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-md">
                    Upcoming
                  </span>
                )}
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-800 text-white shadow-md">
                    Auction Ended
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/90 backdrop-blur-md text-forest-900 shadow-sm capitalize">
                  {listing.category_name || listing.type}
                </span>
              </div>

              {/* Wishlist & Share buttons */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <button
                  onClick={handleToggleWishlist}
                  title="Save to wishlist"
                  className="p-2.5 rounded-full bg-white/80 backdrop-blur-md text-slate-700 hover:text-coral hover:bg-white transition-all shadow-md active:scale-95"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-coral text-coral' : ''}`} />
                </button>
              </div>
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIndex === idx ? 'border-fresh shadow-md scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Location Header */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-earth" />
                <strong>{listing.location}</strong>
              </span>
              <span className="text-slate-400">
                Listed {new Date(listing.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-forest-900 leading-snug">
              {listing.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {listing.description}
            </p>
          </div>

          {listing.latitude != null && listing.longitude != null && (
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-forest-900/10 shadow-premium space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-forest-900">Farm pickup location</h2>
                  <p className="text-xs text-slate-500">Exact map pin shared by the farmer for pickup and delivery planning.</p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${listing.latitude},${listing.longitude}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-forest-800"
                >
                  Open directions
                </a>
              </div>
              <FarmLocationMap latitude={listing.latitude} longitude={listing.longitude} readOnly />
            </div>
          )}

          {/* DYNAMIC CATEGORY SPECIFICATIONS (Livestock vs Fresh Produce) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
            <h3 className="font-display font-bold text-lg text-forest-900 flex items-center gap-2 pb-3 border-b border-gray-100">
              <ShieldCheck className="w-5 h-5 text-fresh" />
              {listing.type === 'livestock' ? 'Livestock Pedigree & Health Disclosures' : 'Agricultural Produce Specifications'}
            </h3>

            {listing.type === 'livestock' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Breed & Registration</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.animal_breed || 'Registered Breed'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Age & Gender</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.animal_age || 'Prime'} • {listing.animal_gender || 'Not specified'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Certified Weight</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.animal_weight || 'Weighed at consigning'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Vaccination Status</span>
                  <span className="text-sm font-bold text-fresh-dark block mt-0.5">
                    {listing.animal_vaccination_status || 'Up to date'}
                  </span>
                </div>

                <div className="sm:col-span-2 p-4 bg-cream/40 rounded-2xl border border-cream-dark/40 space-y-1">
                  <span className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-fresh" />
                    Veterinary & Health Record
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {listing.animal_health_record || 'Full state veterinary inspection completed. Health certificate issued at dispatch.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Variety</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.produce_variety || 'Farm Harvest'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Total Lot Quantity</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.produce_quantity} {listing.produce_unit || 'Units'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Harvest Date</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.produce_harvest_date || 'Peak seasonal harvest'}
                  </span>
                </div>
                <div className="p-3.5 bg-forest-50/50 rounded-2xl border border-forest-900/10">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold block">Freshness Shelf-Life</span>
                  <span className="text-sm font-bold text-forest-900 block mt-0.5">
                    {listing.produce_freshness_duration || 'Optimal cold storage'}
                  </span>
                </div>

                {listing.is_organic_certified && (
                  <div className="sm:col-span-2 p-4 bg-fresh-muted/60 rounded-2xl border border-fresh/30 flex items-center gap-3">
                    <Award className="w-8 h-8 text-fresh shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-forest-900 block">Certified Organic Produce</span>
                      <span className="text-xs text-forest-700">{listing.organic_cert_details || 'Third-party certified non-GMO organic crop.'}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <SaleReadinessChecklist listing={listing} />

          {/* Verified Seller Profile Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <img
                src={listing.seller_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'}
                alt={listing.seller_name}
                className="w-16 h-16 rounded-full object-cover border-2 border-forest-900/10"
              />
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <h4 className="font-display font-bold text-base text-forest-900">{listing.seller_name}</h4>
                  {listing.seller_verified && (
                    <span title="Verified Farm Producer">
                      <ShieldCheck className="w-4 h-4 text-fresh" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-fresh-dark">{listing.farm_name || 'Verified Ranch'}</p>
                <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-slate-500 mt-1">
                  <span className="flex items-center gap-1 font-semibold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {listing.seller_rating == null ? 'New' : parseFloat(listing.seller_rating).toFixed(1)}
                  </span>
                  <span>•</span>
                  <span>{listing.seller_review_count || 0} reviews</span>
                </div>
                {listing.seller_trust_rating != null && listing.seller_honesty_rating != null && <p className="mt-1 text-[11px] text-slate-600">Trust {Number(listing.seller_trust_rating).toFixed(1)}/5 · Honesty {Number(listing.seller_honesty_rating).toFixed(1)}/5</p>}
              </div>
            </div>

            <button
              onClick={() => setMessageModalOpen(true)}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-forest-900 text-white hover:bg-forest-800 transition-all flex items-center gap-2 shrink-0 active:scale-95"
            >
              <MessageSquare className="w-4 h-4 text-fresh-light" />
              Message Farmer
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Real-Time Bidding Console & Bids Table (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Main Live Bidding Console */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6 relative overflow-hidden">
            {/* Top Auction Status Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="text-xs uppercase font-extrabold tracking-wider text-forest-700 flex items-center gap-2">
                <Gavel className="w-4 h-4 text-coral" />
                Live Auction Console
              </span>

              {isWinning && isLive && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-fresh text-white shadow-sm flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  You are leading!
                </span>
              )}
            </div>

            {/* Countdown Box */}
            <div className="p-4 bg-forest-950 text-white rounded-2xl flex flex-col items-center justify-center space-y-2">
              <span className="text-[11px] uppercase tracking-wider text-forest-300 font-bold">
                {isLive ? 'Time Remaining' : isCompleted ? 'Auction Status' : 'Bidding Starts In'}
              </span>
              {isLive ? (
                <CountdownTimer targetDate={listing.end_time} />
              ) : isCompleted ? (
                <span className="text-base font-bold text-gray-300">Auction Finalized</span>
              ) : (
                <CountdownTimer targetDate={listing.start_time} />
              )}
            </div>

            {/* Current Price & Bids */}
            <div className="space-y-1 text-center py-2">
              <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                {isLive ? 'Current Leading Bid' : isCompleted ? 'Winning Final Bid' : 'Starting Bid Price'}
              </span>
              <div className="text-4xl font-display font-black text-forest-900">
                ₹{currentBid.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-500">
                Opening: ₹{parseFloat(listing.starting_price).toLocaleString('en-IN')} • Quality: {listing.quality_grade || 'Not specified'} • Minimum sale: ₹{parseFloat(listing.reserve_price || listing.starting_price).toLocaleString('en-IN')} • Min Increment: ₹{increment.toLocaleString('en-IN')}
              </p>
            </div>

            {/* Soft Close Anti-sniping guarantee */}
            <div className="text-[11px] text-forest-800 bg-fresh-muted/60 p-3 rounded-xl border border-fresh/20 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-fresh shrink-0 mt-0.5" />
              <span>
                <strong>Anti-Sniping Safeguard:</strong> Any bid placed with under 2 minutes remaining extends the timer by 120 seconds.
              </span>
            </div>

            {/* Action Trigger */}
            <div>
              {isLive ? (
                isSellerOwner ? (
                  <div className="p-3 text-center text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl border border-amber-200">
                    You are the seller of this item. Sellers are strictly prohibited from bidding on their own listings.
                  </div>
                ) : (
                  <div className="space-y-2">
                  <button
                    onClick={() => setBidModalOpen(true)}
                    className="w-full py-4 rounded-2xl text-sm font-extrabold bg-coral hover:bg-coral-hover text-white shadow-lg shadow-coral/30 hover:shadow-coral/50 transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Gavel className="w-5 h-5" />
                    Place Bid (Min ₹{minRequiredBid.toLocaleString('en-IN')})
                  </button>
                  <button onClick={() => setOfferModalOpen(true)} className="w-full rounded-2xl border border-forest-900/20 py-3 text-sm font-bold text-forest-900 hover:bg-forest-50">Make a price offer</button>
                  </div>
                )
              ) : isUpcoming ? (
                <div className="p-3 text-center text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl border border-amber-200">
                  Auction will open for live bidding at {new Date(listing.start_time).toLocaleString()}.
                </div>
              ) : (
                <div className="p-4 text-center rounded-2xl bg-gray-100 text-slate-700 space-y-1">
                  <span className="font-bold text-sm block">Auction Completed</span>
                  <p className="text-xs text-slate-500">
                    Won at ₹{parseFloat(listing.winner_bid || currentBid).toLocaleString('en-IN')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Real-Time Bid History Table */}
          <div className="bg-white rounded-3xl p-6 border border-forest-900/10 shadow-premium space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-forest-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-forest-700" />
                Live Bidding Activity ({bids.length})
              </h4>
              <span className="text-[10px] font-bold text-coral bg-coral-light px-2 py-0.5 rounded-full">
                WebSocket Live
              </span>
            </div>

            {bids.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No bids placed yet. Be the first to bid at ₹{parseFloat(listing.starting_price).toLocaleString('en-IN')}!
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto divide-y divide-gray-50">
                {bids.map((b, idx) => (
                  <div key={b.id || idx} className="pt-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-coral live-pulse' : 'bg-gray-300'}`} />
                      <div>
                        <span className="font-bold text-forest-900 block">
                          {b.bidder_name ? `${b.bidder_name.split(' ')[0]} ${b.bidder_name.split(' ')[1]?.[0] || ''}.` : 'Buyer'}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(b.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-display font-bold ${idx === 0 ? 'text-coral text-sm' : 'text-slate-700'}`}>
                        ₹{parseFloat(b.amount).toLocaleString('en-IN')}
                      </span>
                      {idx === 0 && (
                        <span className="block text-[10px] font-bold text-coral">Leading</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal dialogs */}
      {bidModalOpen && (
        <BidModal
          listing={listing}
          isOpen={bidModalOpen}
          onClose={() => setBidModalOpen(false)}
          onSuccess={() => fetchListing()}
        />
      )}

      {offerModalOpen && <BargainOfferModal listing={listing} onClose={() => setOfferModalOpen(false)} onSuccess={() => fetchListing()} />}

      {messageModalOpen && (
        <MessageModal
          seller={{ id: listing.seller_id, name: listing.seller_name, farm_name: listing.farm_name, avatar: listing.seller_avatar }}
          listing={listing}
          isOpen={messageModalOpen}
          onClose={() => setMessageModalOpen(false)}
        />
      )}
    </div>
  );
}
