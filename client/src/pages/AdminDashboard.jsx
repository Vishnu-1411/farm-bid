import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel,
  ShieldCheck,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Eye,
  FileText,
  Sliders,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState(null);

  // User search/filter
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [overviewRes, usersRes, ordersRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/orders')
      ]);
      setOverview(overviewRes.data);
      setUsersList(usersRes.data.users || []);
      setOrdersList(ordersRes.data.orders || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySeller = async (userId, verify) => {
    try {
      await api.put(`/admin/users/${userId}/verify`, { verify });
      setActionMsg(`Profile verification status updated to ${verify ? 'Verified' : 'Unverified'}.`);
      fetchAdminData();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err) {
      alert('Failed to update verification status.');
    }
  };

  const handleModerateListing = async (listingId, status, isFeatured) => {
    try {
      await api.put(`/admin/listings/${listingId}/moderate`, {
        status,
        is_featured: isFeatured
      });
      setActionMsg('Listing moderated successfully.');
      fetchAdminData();
      setTimeout(() => setActionMsg(null), 3000);
    } catch (err) {
      alert('Failed to moderate listing.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-red-200 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-display font-bold text-forest-900">Access Denied</h2>
        <p className="text-xs text-slate-500">
          This dashboard is strictly reserved for authorized FarmBid platform administrators and compliance directors.
        </p>
        <Link to="/" className="inline-block px-5 py-2 rounded-xl text-xs font-bold bg-forest-900 text-white">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-4 border-coral border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500">Loading Admin Control Console...</p>
      </div>
    );
  }

  const filteredUsers = usersList.filter(u => {
    if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
    if (userSearch) {
      const q = userSearch.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.farm_name && u.farm_name.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-forest-950 text-white rounded-3xl p-6 sm:p-8 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-coral px-2.5 py-0.5 rounded-full bg-coral/20 border border-coral/30">
            Platform Operations & Compliance
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white mt-2">
            FarmBid Administrator Console
          </h1>
          <p className="text-xs text-forest-200 mt-1">
            Seller verification vetting, listing moderation, auction auditing, and transaction management.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/auctions"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20"
          >
            Live Marketplace View
          </Link>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 bg-fresh-muted text-fresh-dark text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Total Users</span>
          <span className="text-2xl sm:text-3xl font-display font-black text-forest-900">
            {overview?.stats?.users?.total_users || 0}
          </span>
          <span className="text-[10px] text-slate-500 block">
            {overview?.stats?.users?.total_sellers} Farmers • {overview?.stats?.users?.total_buyers} Buyers
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Pending Verifications</span>
          <span className="text-2xl sm:text-3xl font-display font-black text-coral">
            {overview?.pendingVerifications?.length || 0}
          </span>
          <span className="text-[10px] text-slate-500 block">Farm premises reviews queued</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Live Auctions</span>
          <span className="text-2xl sm:text-3xl font-display font-black text-fresh-dark">
            {overview?.stats?.listings?.live_auctions || 0}
          </span>
          <span className="text-[10px] text-slate-500 block">Active floor listings</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Settled Trade Volume</span>
          <span className="text-2xl sm:text-3xl font-display font-black text-forest-900">
            ${parseFloat(overview?.stats?.listings?.total_settled_volume || 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-500 block">Protected by platform escrow</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-forest-900/10 pb-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', label: 'Overview & Verification Queue' },
          { id: 'users', label: `User Management (${usersList.length})` },
          { id: 'orders', label: `Transactions & Orders (${ordersList.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === tab.id
                ? 'bg-forest-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-forest-50 hover:text-forest-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & SELLER VERIFICATION QUEUE */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Pending Verifications */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-display font-bold text-base text-forest-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-fresh" />
                Seller Verification Requests Queue ({overview?.pendingVerifications?.length || 0})
              </h3>
            </div>

            {overview?.pendingVerifications?.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                All submitted farm credentials have been audited and verified.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {overview?.pendingVerifications?.map((seller) => (
                  <div key={seller.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <h4 className="font-bold text-sm text-forest-900">{seller.name}</h4>
                      <p className="text-xs font-semibold text-fresh-dark">{seller.farm_name || 'Independent Producer'}</p>
                      <p className="text-slate-500">{seller.email} • {seller.location}</p>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        Uploaded Document: <span className="underline font-mono">{seller.verification_doc}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleVerifySeller(seller.id, true)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-fresh text-white hover:bg-fresh-dark flex items-center gap-1.5 shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        Approve & Verify
                      </button>
                      <button
                        onClick={() => handleVerifySeller(seller.id, false)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-gray-100 text-slate-600 hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-display font-bold text-lg text-forest-900">
              Registered Platform Accounts
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search name, email, or farm..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="px-3 py-1.5 bg-forest-50/70 border border-forest-900/15 rounded-xl text-xs text-forest-900"
              />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-1.5 bg-forest-50/70 border border-forest-900/15 rounded-xl text-xs text-forest-900"
              >
                <option value="all">All Roles</option>
                <option value="seller">Sellers / Farmers</option>
                <option value="buyer">Buyers</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-forest-50/70 text-forest-900 font-bold uppercase tracking-wider text-[10px] border-b border-forest-900/10">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Farm / Entity</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-forest-50/30">
                    <td className="p-3">
                      <span className="font-bold text-forest-900 block">{u.name}</span>
                      <span className="text-slate-400 text-[11px]">{u.email}</span>
                    </td>
                    <td className="p-3 uppercase font-bold text-[10px]">
                      <span className={`px-2 py-0.5 rounded-full ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : u.role === 'seller'
                          ? 'bg-fresh-muted text-fresh-dark'
                          : 'bg-blue-50 text-blue-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700 font-medium">
                      {u.farm_name || (u.role === 'delivery_partner' ? `${u.vehicle_type || 'Vehicle'}${u.vehicle_registration ? ` · ${u.vehicle_registration}` : ''}` : 'Individual')}
                    </td>
                    <td className="p-3 text-slate-500">
                      {u.location || 'N/A'}
                    </td>
                    <td className="p-3">
                      {u.is_verified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-fresh">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Unverified</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1">
                      {['seller', 'delivery_partner'].includes(u.role) && (
                        <button
                          onClick={() => handleVerifySeller(u.id, !u.is_verified)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            u.is_verified
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-fresh text-white hover:bg-fresh-dark'
                          }`}
                        >
                          {u.is_verified ? 'Revoke Verification' : u.role === 'delivery_partner' ? 'Verify Driver' : 'Verify Farm'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS & SETTLEMENTS */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
          <h3 className="font-display font-bold text-lg text-forest-900">
            Platform Transactions & Escrow Orders
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-forest-50/70 text-forest-900 font-bold uppercase tracking-wider text-[10px] border-b border-forest-900/10">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Listing Title</th>
                  <th className="p-3">Buyer</th>
                  <th className="p-3">Seller</th>
                  <th className="p-3">Settlement Amount</th>
                  <th className="p-3">Escrow Status</th>
                  <th className="p-3">Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ordersList.map((ord) => (
                  <tr key={ord.id} className="hover:bg-forest-50/30">
                    <td className="p-3 font-mono font-bold text-forest-900">
                      #{ord.id}
                    </td>
                    <td className="p-3 font-bold text-forest-900 max-w-xs truncate">
                      {ord.listing_title}
                    </td>
                    <td className="p-3 text-slate-700">
                      {ord.buyer_name}
                    </td>
                    <td className="p-3 text-slate-700">
                      {ord.farm_name || ord.seller_name}
                    </td>
                    <td className="p-3 font-display font-bold text-forest-900">
                      ${parseFloat(ord.amount).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-fresh-muted text-fresh-dark capitalize">
                        {ord.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-500">
                      {ord.tracking_number || 'Awaiting'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
