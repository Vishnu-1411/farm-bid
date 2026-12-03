import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShieldCheck, Heart, Users, ArrowUpRight, Flame } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSaleReadiness } from '../../utils/saleReadiness';

export default function AuctionCard({ listing, onQuickBid }) {
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // Safely parse images array
  let images = [];
  try {
    images = typeof listing.images === 'string' ? JSON.parse(listing.images) : listing.images;
  } catch (e) {
    images = [];
  }
  const mainImage = images && images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80';

  const isLive = listing.status === 'live';
  const isUpcoming = listing.status === 'upcoming';
  const isCompleted = listing.status === 'completed';
  const readiness = getSaleReadiness(listing);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setSaving(true);
      const res = await api.post(`/wishlist/toggle/${listing.id}`);
      setIsSaved(res.data.saved);
    } catch (err) {
      console.error('Failed to toggle wishlist:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-premium hover:shadow-card-hover transition-all duration-300 flex flex-col h-full">
      {/* Image Container with Badges */}
      <div className="relative aspect-[4/3] overflow-hidden bg-forest-950/5">
        <img
          src={mainImage}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Status Badge */}
            {isLive && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-coral text-white shadow-sm">
                <span className="w-2 h-2 rounded-full bg-white live-pulse" />
                LIVE
              </span>
            )}
            {isUpcoming && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-sm">
                Upcoming
              </span>
            )}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-700 text-white shadow-sm">
                Completed
              </span>
            )}

            {/* Category / Type Tag */}
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-md text-forest-900 shadow-sm capitalize">
              {listing.category_name || listing.type}
            </span>
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            disabled={saving}
            title={isSaved ? "Saved to Wishlist" : "Save to Wishlist"}
            className="p-2 rounded-full bg-white/80 backdrop-blur-md text-slate-700 hover:text-coral hover:bg-white transition-all shadow-sm active:scale-95"
          >
            <Heart className={`w-4 h-4 transition-colors ${isSaved ? 'fill-coral text-coral' : ''}`} />
          </button>
        </div>

        {/* Live Countdown Overlay at Bottom of Image */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white z-10">
          {isLive && (
            <div className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-medium border border-white/10 flex items-center gap-1.5">
              <CountdownTimer targetDate={listing.end_time} compact />
            </div>
          )}
          {listing.total_bids > 0 && (
            <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-medium border border-white/10 flex items-center gap-1 ml-auto">
              <Users className="w-3.5 h-3.5 text-fresh-light" />
              <span>{listing.total_bids} bids</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Location & Seller Verification */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="flex items-center gap-1 truncate max-w-[65%]">
              <MapPin className="w-3.5 h-3.5 text-earth shrink-0" />
              <span className="truncate">{listing.location}</span>
            </span>
            {(listing.seller_verified || listing.is_verified) && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3 text-fresh" />
                Verified Farm
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/auctions/${listing.id}`}
            className="block font-display font-bold text-base text-forest-900 group-hover:text-fresh transition-colors line-clamp-1"
          >
            {listing.title}
          </Link>

          {/* Subtitle / Attributes */}
          <p className="text-xs text-slate-600 mt-1 line-clamp-1">
            {listing.type === 'livestock'
              ? `${listing.animal_breed || 'Heritage breed'} • ${listing.animal_age || 'Prime age'} • ${listing.animal_gender || ''}`
              : `${listing.produce_variety || 'Farm Harvest'} • ${listing.produce_quantity || ''} ${listing.produce_unit || 'Lot'} ${listing.is_organic_certified ? '• Organic' : ''}`}
          </p>
          <p className="text-[10px] text-slate-500 mt-2">
            Listing details provided: <span className="font-semibold text-forest-800">{readiness.completed}/{readiness.total}</span>
          </p>
        </div>

        {/* Pricing & CTA Section */}
        <div className="pt-3 border-t border-forest-900/10 flex items-end justify-between gap-2 mt-auto">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
              {isLive ? 'Current Highest Bid' : isCompleted ? 'Final Winning Bid' : 'Starting Bid'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-display font-extrabold text-forest-900">
                ₹{parseFloat(listing.current_bid || listing.starting_price).toLocaleString('en-IN')}
              </span>
              {listing.starting_price && parseFloat(listing.current_bid) > parseFloat(listing.starting_price) && (
                <span className="text-[11px] text-slate-400 line-through">
                  ₹{parseFloat(listing.starting_price).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-1.5">
            {isLive && onQuickBid ? (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onQuickBid(listing);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-coral text-white hover:bg-coral-hover shadow-sm active:scale-95 transition-all flex items-center gap-1"
              >
                Bid Now
              </button>
            ) : null}

            <Link
              to={`/auctions/${listing.id}`}
              className="p-2 rounded-xl text-xs font-bold bg-forest-900 text-white hover:bg-forest-800 transition-all flex items-center justify-center"
              title="View Auction Details"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
