import React from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel,
  ShieldCheck,
  Award,
  Truck,
  HeartHandshake,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Beef,
  Leaf
} from 'lucide-react';

export default function HowItWorks() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs uppercase font-extrabold tracking-wider text-fresh px-3 py-1 rounded-full bg-fresh-muted/60">
          Transparent Agricultural Commerce
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-forest-900 tracking-tight">
          How FarmBid Works
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          FarmBid replaces opaque middlemen and closed-door livestock exchanges with a fair, open, and audited digital auction mechanism.
        </p>
      </div>

      {/* For Sellers / Producers */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-forest-900/10 shadow-premium space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-fresh/10 text-fresh flex items-center justify-center font-display font-black text-xl">
            S
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-600">The Producer Journey</span>
            <h2 className="text-2xl font-display font-extrabold text-forest-900">For Farmers & Livestock Breeders</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-forest-50/50 border border-forest-900/10 space-y-3">
            <span className="text-xs font-extrabold text-fresh block">STEP 01</span>
            <h3 className="font-display font-bold text-base text-forest-900">Verification & Farm Profile</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Create your account and submit your farm records, livestock health documents, or applicable Indian organic certification. Verification helps buyers understand your farm and its practices.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-forest-50/50 border border-forest-900/10 space-y-3">
            <span className="text-xs font-extrabold text-fresh block">STEP 02</span>
            <h3 className="font-display font-bold text-base text-forest-900">List Products with Video & Pedigree</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload photos, video walks, health records, brix sweetness, or harvest dates. Set your starting reserve price and minimum increments.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-forest-50/50 border border-forest-900/10 space-y-3">
            <span className="text-xs font-extrabold text-fresh block">STEP 03</span>
            <h3 className="font-display font-bold text-base text-forest-900">Live Bidding & Guaranteed Escrow</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Watch bids arrive in real-time. Once the auction ends, buyer funds are held in escrow. Payout is released directly upon freight dispatch.
            </p>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Link
            to="/register?role=seller"
            className="px-6 py-3 rounded-xl text-xs font-bold bg-fresh text-white hover:bg-fresh-dark flex items-center gap-2"
          >
            Become a Verified Farmer &rarr;
          </Link>
        </div>
      </div>

      {/* For Buyers */}
      <div className="bg-forest-950 text-white rounded-3xl p-8 sm:p-12 shadow-premium space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-coral/20 text-coral flex items-center justify-center font-display font-black text-xl">
            B
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-300">The Buyer Journey</span>
            <h2 className="text-2xl font-display font-extrabold text-white">For Wholesale & Direct Buyers</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <span className="text-xs font-extrabold text-coral block">STEP 01</span>
            <h3 className="font-display font-bold text-base text-white">Filter Verified Lots</h3>
            <p className="text-xs text-forest-200 leading-relaxed">
              Explore breeding bulls, heifers, sheep flocks, and pallet-sized organic fruits and vegetables filtered by state, breed, and price.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <span className="text-xs font-extrabold text-coral block">STEP 02</span>
            <h3 className="font-display font-bold text-base text-white">Place Verified Real-Time Bids</h3>
            <p className="text-xs text-forest-200 leading-relaxed">
              Submit bids with anti-sniping protection. If someone outbids you, instant alerts give you time to adjust your strategy.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <span className="text-xs font-extrabold text-coral block">STEP 03</span>
            <h3 className="font-display font-bold text-base text-white">Direct Logistics & Inspection</h3>
            <p className="text-xs text-forest-200 leading-relaxed">
              Coordinate transport directly with the farmer through our encrypted chat. Inspect upon delivery before funds leave escrow.
            </p>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Link
            to="/auctions"
            className="px-6 py-3 rounded-xl text-xs font-bold bg-coral text-white hover:bg-coral-hover flex items-center gap-2"
          >
            Explore Live Auctions &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
