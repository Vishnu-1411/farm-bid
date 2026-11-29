import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, Award, Users, Sprout, Gavel } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs uppercase font-extrabold tracking-wider text-fresh px-3 py-1 rounded-full bg-fresh-muted/60">
          Our Agricultural Mission
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-forest-900 tracking-tight">
          Empowering Farmers. <br />
          Transforming Agricultural Trade.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          FarmBid was founded on a simple principle: farmers deserve fair market value for their labor, and buyers deserve complete transparency into where their food and livestock come from.
        </p>
      </div>

      {/* Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 bg-white rounded-3xl border border-forest-900/10 shadow-premium space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-fresh/10 text-fresh flex items-center justify-center">
            <Sprout className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-forest-900">Direct From the Soil</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            By connecting producers directly to buyers, FarmBid eliminates predatory intermediaries and returns up to 40% more margin to independent farming families.
          </p>
        </div>

        <div className="p-8 bg-white rounded-3xl border border-forest-900/10 shadow-premium space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-coral/10 text-coral flex items-center justify-center">
            <Gavel className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-forest-900">Transparent Auction Price Discovery</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Closed livestock barns often manipulate prices behind closed doors. On FarmBid, every bid is recorded on-screen in real time with server-side validation.
          </p>
        </div>

        <div className="p-8 bg-white rounded-3xl border border-forest-900/10 shadow-premium space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-900/10 text-forest-900 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-forest-900">Verified Animal Welfare & Health</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            All registered livestock producers adhere to state veterinary health inspections, verified vaccination logs, and humane handling charters.
          </p>
        </div>
      </div>

      {/* Story Card */}
      <div className="bg-forest-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
            Built by Farmers, For Farmers
          </h2>
          <p className="text-xs sm:text-sm text-forest-200 leading-relaxed">
            Generations of agricultural families have struggled under the weight of centralized distribution conglomerates dictating below-cost pricing. FarmBid equips independent ranchers, cattlemen, orchard growers, and poultry stewards with the same cutting-edge digital auction technology previously reserved for financial institutions.
          </p>
          <div className="pt-2">
            <Link
              to="/auctions"
              className="inline-flex px-6 py-3 rounded-xl text-xs font-bold bg-coral hover:bg-coral-hover text-white shadow-md"
            >
              Explore Live Auctions Today &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
