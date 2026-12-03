import React, { useState } from 'react';
import { X, Gavel, ShieldCheck, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function BidModal({ listing, isOpen, onClose, onSuccess }) {
  const { user, isAuthenticated } = useAuth();
  const [customAmount, setCustomAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !listing) return null;

  const currentBid = parseFloat(listing.current_bid || listing.starting_price);
  const increment = parseFloat(listing.bid_increment || 25);
  const sellerFloor = parseFloat(listing.reserve_price || listing.starting_price);
  const minBid = listing.total_bids === 0
    ? Math.max(parseFloat(listing.starting_price), sellerFloor)
    : Math.max(Math.round((currentBid + increment) * 100) / 100, sellerFloor);

  const presets = [
    { label: `+₹${increment.toLocaleString('en-IN')}`, amount: minBid },
    { label: `+₹${(increment * 2).toLocaleString('en-IN')}`, amount: Math.round((currentBid + increment * 2) * 100) / 100 },
    { label: `+₹${(increment * 4).toLocaleString('en-IN')}`, amount: Math.round((currentBid + increment * 4) * 100) / 100 },
    { label: `+₹${(increment * 10).toLocaleString('en-IN')}`, amount: Math.round((currentBid + increment * 10) * 100) / 100 },
  ];

  const handleSelectPreset = (val) => {
    setCustomAmount(String(val));
    setError(null);
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      setError('Please log in as a buyer to place a competitive bid.');
      return;
    }

    if (user.id === listing.seller_id) {
      setError('Sellers are not permitted to bid on their own agricultural listings.');
      return;
    }

    const bidVal = parseFloat(customAmount);
    if (!bidVal || isNaN(bidVal)) {
      setError('Please enter a valid bid amount.');
      return;
    }

    if (bidVal < minBid) {
      setError(`Minimum bid required is ₹${minBid.toLocaleString('en-IN')}.`);
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/bids/${listing.id}`, { amount: bidVal });

      // Trigger celebratory confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4F8A48', '#123D2A', '#E2583E', '#F5F1E8']
      });

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess(res.data);
        onClose();
        setSuccess(false);
        setCustomAmount('');
      }, 1800);
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to record bid. Please try again.';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-modal overflow-hidden border border-forest-900/10">
        {/* Header */}
        <div className="bg-gradient-to-r from-forest-900 to-forest-800 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-coral/20 border border-coral/30 flex items-center justify-center text-coral">
              <Gavel className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg leading-tight">Place Competitive Bid</h3>
              <p className="text-xs text-forest-200">Real-time agricultural auction engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-fresh/10 text-fresh flex items-center justify-center mx-auto border-2 border-fresh animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-display font-bold text-xl text-forest-900">Bid Successfully Recorded!</h4>
              <p className="text-sm text-slate-600">
                You are now the leading bidder at <strong className="text-forest-900 font-bold">₹{parseFloat(customAmount).toLocaleString('en-IN')}</strong>.
              </p>
            </div>
          ) : (
            <form onSubmit={handlePlaceBid} className="space-y-5">
              {/* Listing Overview snippet */}
              <div className="p-3.5 bg-forest-50/70 rounded-2xl border border-forest-900/10 flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gray-200 overflow-hidden shrink-0">
                  <img
                    src={listing.images ? (typeof listing.images === 'string' ? JSON.parse(listing.images)[0] : listing.images[0]) : ''}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs text-forest-900 truncate">{listing.title}</h4>
                  <p className="text-[11px] text-slate-500">{listing.location} • {listing.seller_name || 'Verified Farm'}</p>
                </div>
              </div>

              {/* Current High Bid & Min Increment */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-cream/40 rounded-xl border border-cream-dark/40">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">Current High Bid</span>
                  <span className="text-xl font-display font-extrabold text-forest-900">
                    ₹{currentBid.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 bg-fresh-muted/50 rounded-xl border border-fresh/20">
                  <span className="text-[11px] uppercase tracking-wider text-forest-700 font-semibold block">Min Required Bid</span>
                  <span className="text-xl font-display font-extrabold text-forest-900">
                    ₹{minBid.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Quick Increment Buttons */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  Quick Bid Increments
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {presets.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(p.amount)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                        parseFloat(customAmount) === p.amount
                          ? 'bg-forest-900 text-white border-forest-900 shadow-sm'
                          : 'bg-white hover:bg-forest-50 text-forest-900 border-forest-900/15'
                      }`}
                    >
                      {p.label}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        ₹{p.amount.toLocaleString('en-IN')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Bid Input */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Or enter your exact bid amount (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="1"
                    min={minBid}
                    placeholder={`e.g. ${minBid}`}
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setError(null);
                    }}
                    className="w-full pl-8 pr-4 py-2.5 text-base font-bold text-forest-900 bg-white border border-forest-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-fresh"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Guarantees */}
              <div className="text-[11px] text-slate-500 space-y-1 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="flex items-center gap-1.5 text-forest-800 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-fresh shrink-0" />
                  <span>Protected by FarmBid Escrow & Animal Welfare Guarantee</span>
                </div>
                <p>
                  By submitting this bid, you enter a binding auction agreement. In the event of a winning bid, payment will be secured in escrow until livestock/produce delivery is verified.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !customAmount}
                  className="w-2/3 py-2.5 rounded-xl text-xs font-bold text-white bg-coral hover:bg-coral-hover shadow-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <Gavel className="w-4 h-4" />
                      Confirm & Submit Bid
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
