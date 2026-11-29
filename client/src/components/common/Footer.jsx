import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, PhoneCall, Mail, MapPin, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-white pt-16 pb-12 border-t border-forest-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-900/60">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/farmbid-logo.png"
                alt="FarmBid Logo"
                className="h-10 w-auto object-contain bg-white/95 rounded-xl p-1"
              />
              <span className="text-2xl font-display font-extrabold tracking-tight text-white">
                Farm<span className="text-coral">Bid</span>
              </span>
            </Link>
            <p className="text-xs text-forest-200 leading-relaxed max-w-sm">
              FarmBid is the premier agricultural auction marketplace directly linking verified livestock breeders, independent farmers, and wholesale buyers through fair, transparent real-time bidding.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-forest-300">
              <div className="flex items-center gap-1.5 bg-forest-900/80 px-3 py-1.5 rounded-full border border-forest-800">
                <ShieldCheck className="w-4 h-4 text-fresh" />
                <span>Indian Farm Standards</span>
              </div>
              <div className="flex items-center gap-1.5 bg-forest-900/80 px-3 py-1.5 rounded-full border border-forest-800">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Escrow Secured</span>
              </div>
            </div>
          </div>

          {/* Quick Marketplace Links */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-forest-200">
              <li>
                <Link to="/auctions?status=live" className="hover:text-fresh transition-colors">
                  Live Auctions
                </Link>
              </li>
              <li>
                <Link to="/auctions?category=cows-buffaloes" className="hover:text-fresh transition-colors">
                  Cows & Buffaloes
                </Link>
              </li>
              <li>
                <Link to="/auctions?category=goats" className="hover:text-fresh transition-colors">
                  Breeding Goats
                </Link>
              </li>
              <li>
                <Link to="/auctions?category=sheep" className="hover:text-fresh transition-colors">
                  Dorper & Merino Sheep
                </Link>
              </li>
              <li>
                <Link to="/auctions?category=poultry" className="hover:text-fresh transition-colors">
                  Pasture-Raised Poultry
                </Link>
              </li>
              <li>
                <Link to="/auctions?type=produce" className="hover:text-fresh transition-colors">
                  Fresh Farm Produce
                </Link>
              </li>
            </ul>
          </div>

          {/* Producers & Buyers */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Farmers & Buyers
            </h4>
            <ul className="space-y-2 text-xs text-forest-200">
              <li>
                <Link to="/register?role=seller" className="hover:text-fresh transition-colors font-medium text-fresh-light">
                  Become a Verified Seller
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-fresh transition-colors">
                  How Auctions Work
                </Link>
              </li>
              <li>
                <Link to="/dashboard/seller" className="hover:text-fresh transition-colors">
                  Seller Portal & Metrics
                </Link>
              </li>
              <li>
                <Link to="/dashboard/buyer" className="hover:text-fresh transition-colors">
                  Buyer Dashboard & Bids
                </Link>
              </li>
              <li>
                <span className="text-forest-400 cursor-not-allowed">
                  Livestock Transport Network
                </span>
              </li>
              <li>
                <span className="text-forest-400 cursor-not-allowed">
                  Humane Handling Certification
                </span>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-3">
            <h4 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Support & Headquarters
            </h4>
            <div className="space-y-2.5 text-xs text-forest-200">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-earth shrink-0 mt-0.5" />
                <span>Vishnu • FarmBid, Annur, Coimbatore, Tamil Nadu, India</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-fresh shrink-0" />
                <span>+91 94431 01299 / 1800-425-FARM (Tamil Nadu Support)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-coral shrink-0" />
                <span>support@farmbid.in</span>
              </div>
              <div className="pt-2">
                <span className="text-[11px] text-forest-400 block mb-1">State Helpdesk:</span>
                <span className="text-xs font-medium text-forest-200">Mon - Sat: 6:00 AM - 9:00 PM IST (தமிழ் / English)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Animal Welfare & Ethical Sourcing Notice */}
        <div className="py-6 border-b border-forest-900/60 text-[11px] text-forest-300 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-fresh shrink-0" />
            <span>
              <strong>FarmBid Animal Welfare Charter:</strong> All livestock listed on FarmBid must adhere to strict state veterinary inspection, humane handling protocols, and clear disease disclosure.
            </span>
          </div>
          <span className="text-forest-400 shrink-0">
            Fair Prices • Zero Intermediary Exploitation
          </span>
        </div>

        {/* Bottom copyright & legal */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-forest-400">
          <p>&copy; {new Date().getFullYear()} FarmBid Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-white transition-colors">About</Link>
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Auction</span>
            <span className="hover:text-white cursor-pointer transition-colors">Security & Escrow</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
