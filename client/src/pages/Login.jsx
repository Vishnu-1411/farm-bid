import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Gavel, ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'buyer';

  const [activeTab, setActiveTab] = useState(['seller', 'delivery_partner'].includes(defaultRole) ? defaultRole : 'buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login(email, password, activeTab);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'seller') {
        navigate('/dashboard/seller');
      } else if (user.role === 'delivery_partner') {
        navigate('/dashboard/delivery');
      } else {
        navigate('/dashboard/buyer');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async (role) => {
    setError(null);
    setSubmitting(true);
    try {
      const user = await demoLogin(role);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'seller') {
        navigate('/dashboard/seller');
      } else if (user.role === 'delivery_partner') {
        navigate('/dashboard/delivery');
      } else {
        navigate('/dashboard/buyer');
      }
    } catch (err) {
      setError('Demo login failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-forest-900/10 shadow-modal overflow-hidden">
        {/* Top Header */}
        <div className="bg-forest-950 text-white p-6 sm:p-8 text-center space-y-2 relative overflow-hidden">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <img src="/farmbid-logo.png" alt="FarmBid" className="h-10 w-auto bg-white/90 p-1 rounded-xl" />
            <span className="text-xl font-display font-extrabold text-white">
              Farm<span className="text-coral">Bid</span>
            </span>
          </Link>
          <h2 className="text-2xl font-display font-extrabold text-white">Welcome Back</h2>
          <p className="text-xs text-forest-200">
            Sign in to access your auctions, placed bids, or seller inventory.
          </p>
        </div>

        {/* Portal Switcher Tabs */}
        <div className="grid grid-cols-3 p-1.5 bg-gray-100 border-b border-gray-200 text-[10px] sm:text-xs font-bold gap-1">
          <button
            onClick={() => {
              setActiveTab('buyer');
              setError(null);
            }}
            className={`py-2.5 rounded-xl transition-all ${
              activeTab === 'buyer'
                ? 'bg-white text-forest-900 shadow-sm'
                : 'text-slate-500 hover:text-forest-900'
            }`}
          >
            Buyer Portal
          </button>
          <button
            onClick={() => {
              setActiveTab('seller');
              setError(null);
            }}
            className={`py-2.5 rounded-xl transition-all ${
              activeTab === 'seller'
                ? 'bg-forest-900 text-white shadow-sm'
                : 'text-slate-500 hover:text-forest-900'
            }`}
          >
            Seller Portal
          </button>
          <button
            onClick={() => { setActiveTab('delivery_partner'); setError(null); }}
            className={`py-2.5 px-1 rounded-xl transition-all ${activeTab === 'delivery_partner' ? 'bg-coral text-white shadow-sm' : 'text-slate-500 hover:text-forest-900'}`}
          >
            Driver Portal
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-forest-900 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder={activeTab === 'seller' ? 'farmer@greenpastures.com' : activeTab === 'delivery_partner' ? 'driver@example.com' : 'buyer@farmbid.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
                <Mail className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-forest-900">
                  Password
                </label>
                <a href={`mailto:support@farmbid.in?subject=FarmBid%20account%20recovery&body=${encodeURIComponent(`Please help me recover access to my FarmBid account (${email}).`)}`} className="text-[11px] text-fresh font-semibold hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
                <Lock className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-forest-900 hover:bg-forest-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to {activeTab === 'seller' ? 'Seller Portal' : activeTab === 'delivery_partner' ? 'Driver Portal' : 'Buyer Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Demo Login Shortcuts */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block text-center">
              Quick 1-Click Demo Logins
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSignIn('buyer')}
                className="p-2 rounded-xl border border-forest-900/10 bg-forest-50/50 hover:bg-forest-100 text-forest-900 text-[11px] font-bold text-center transition-colors"
              >
                Buyer Demo
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('seller')}
                className="p-2 rounded-xl border border-forest-900/10 bg-forest-50/50 hover:bg-forest-100 text-fresh-dark text-[11px] font-bold text-center transition-colors"
              >
                Farmer Demo
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDemoSignIn('delivery_partner')}
                className="p-2 rounded-xl border border-coral/20 bg-coral/5 hover:bg-coral/10 text-coral text-[11px] font-bold text-center transition-colors disabled:opacity-50"
              >
                Driver Demo
              </button>
            </div>
          </div>

          {/* Registration link */}
          <div className="text-center text-xs text-slate-500 pt-2">
            Don't have an account?{' '}
            <Link
              to={`/register?role=${activeTab}`}
              className="font-bold text-forest-900 hover:text-fresh underline"
            >
              Register here &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
