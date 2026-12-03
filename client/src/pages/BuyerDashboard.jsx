import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Gavel,
  Trophy,
  Heart,
  Bell,
  Handshake,
  ShoppingBag,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Truck,
  User,
  ExternalLink,
  MapPin,
  Phone
} from 'lucide-react';
import AuctionCard from '../components/common/AuctionCard';
import BidModal from '../components/common/BidModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import TrustReviewForm from '../components/common/TrustReviewForm';
import FarmLocationMap from '../components/common/FarmLocationMap';
import DeliveryTrackingMap from '../components/common/DeliveryTrackingMap';

function DeliveryDestinationForm({ order, onSaved }) {
  const [address, setAddress] = useState(order.dropoff_address || '');
  const [point, setPoint] = useState({ latitude: order.dropoff_latitude ?? '', longitude: order.dropoff_longitude ?? '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const saveDestination = async (event) => {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      await api.put(`/delivery/orders/${order.id}/destination`, { address, ...point });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save the delivery destination.');
    } finally { setSaving(false); }
  };
  return (
    <form onSubmit={saveDestination} className="rounded-2xl border border-forest-900/10 bg-white p-4 space-y-3">
      <div><h5 className="text-sm font-bold text-forest-900">Set your delivery destination</h5><p className="text-[11px] text-slate-500 mt-1">Add an address and pin so nearby delivery partners can find this order.</p></div>
      <input required maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Delivery address, village / town, district" className="w-full rounded-xl border border-forest-900/15 bg-forest-50/40 px-3 py-2.5 text-xs text-forest-900" />
      <FarmLocationMap title="Pin the buyer delivery location" instructions="Tap the map to mark where the order should be delivered." latitude={point.latitude} longitude={point.longitude} onChange={setPoint} />
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <button disabled={saving || point.latitude === '' || point.longitude === ''} className="rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{saving ? 'Saving destination…' : 'Save delivery destination'}</button>
    </form>
  );
}

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'bids';

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedBidListing, setSelectedBidListing] = useState(null);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    fetchBuyerDashboard();
    api.get('/offers/buyer').then(r => setOffers(r.data.offers || [])).catch(() => {});
  }, []);

  const fetchBuyerDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/buyer');
      setDashboardData(res.data);
    } catch (err) {
      console.error('Failed to load buyer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchBuyerDashboard();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-4 border-fresh border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500">Loading Buyer Hub...</p>
      </div>
    );
  }

  const stats = dashboardData?.stats || {
    activeBidsCount: 0,
    leadingCount: 0,
    outbidCount: 0,
    wonCount: 0,
    totalSpent: 0,
    wishlistCount: 0
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-forest-950 text-white rounded-3xl p-6 sm:p-8 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-fresh-light px-2.5 py-0.5 rounded-full bg-forest-900 border border-forest-800">
            Wholesale & Direct Buyer Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white mt-2">
            Welcome, {user?.name}
          </h1>
          <p className="text-xs text-forest-200 mt-1">
            Track active live bids, reclaim the lead on outbid auctions, and manage secured escrow purchases.
          </p>
        </div>

        <Link
          to="/auctions?status=live"
          className="px-5 py-3 rounded-2xl text-xs font-bold bg-coral hover:bg-coral-hover text-white shadow-md flex items-center gap-2 shrink-0 active:scale-95 transition-all"
        >
          <Gavel className="w-4 h-4" />
          Explore Live Auctions
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-forest-900/10 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Active Bids</span>
          <span className="text-xl sm:text-2xl font-display font-black text-forest-900 mt-1 block">
            {stats.activeBidsCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-fresh/30 bg-fresh-muted/20 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-fresh font-bold block">Currently Leading</span>
          <span className="text-xl sm:text-2xl font-display font-black text-fresh-dark mt-1 block">
            {stats.leadingCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-coral/30 bg-coral-light/20 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-coral font-bold block">Outbid Alerts</span>
          <span className="text-xl sm:text-2xl font-display font-black text-coral mt-1 block">
            {stats.outbidCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-forest-900/10 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Won Auctions</span>
          <span className="text-xl sm:text-2xl font-display font-black text-forest-900 mt-1 block">
            {stats.wonCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-forest-900/10 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Saved Wishlist</span>
          <span className="text-xl sm:text-2xl font-display font-black text-forest-900 mt-1 block">
            {stats.wishlistCount}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-forest-900/10 shadow-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Total Volume</span>
          <span className="text-xl sm:text-2xl font-display font-black text-forest-900 mt-1 block">
            ₹{stats.totalSpent.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-forest-900/10 pb-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'bids', label: `Active Bids Tracker (${stats.activeBidsCount})`, icon: Gavel },
          { id: 'orders', label: `Won Auctions & Deliveries (${stats.wonCount})`, icon: Trophy },
          { id: 'offers', label: `My Offers (${offers.filter(o => ['pending','countered'].includes(o.status)).length})`, icon: Handshake },
          { id: 'wishlist', label: `Saved Wishlist (${stats.wishlistCount})`, icon: Heart },
          { id: 'notifications', label: 'Notifications Center', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-forest-50 hover:text-forest-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACTIVE BIDS TRACKER */}
      {currentTab === 'bids' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-4">
          <h3 className="font-display font-bold text-lg text-forest-900">
            Real-Time Live Bids Tracker
          </h3>

          <div className="space-y-3">
            {dashboardData?.activeBids?.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Gavel className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">You haven't placed any bids on active auctions yet.</p>
                <Link
                  to="/auctions?status=live"
                  className="inline-flex px-4 py-2 rounded-xl text-xs font-bold bg-forest-900 text-white"
                >
                  Explore Live Auctions
                </Link>
              </div>
            ) : (
              dashboardData?.activeBids?.map((item) => (
                <div
                  key={item.listing_id}
                  className="p-4 sm:p-5 rounded-2xl border border-forest-900/10 bg-forest-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-sm transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.is_winning
                          ? 'bg-fresh text-white'
                          : 'bg-coral text-white'
                      }`}>
                        {item.status_label}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {item.category_name} • {item.farm_name || item.seller_name}
                      </span>
                    </div>

                    <Link
                      to={`/auctions/${item.listing_id}`}
                      className="font-display font-bold text-sm text-forest-900 hover:text-fresh block line-clamp-1"
                    >
                      {item.title}
                    </Link>

                    <p className="text-xs text-slate-500">
                      Your Highest Bid: <strong className="text-forest-900 font-bold">₹{parseFloat(item.my_highest_bid).toLocaleString('en-IN')}</strong>
                      {' • '}
                      Current Leading Bid: <strong className="text-coral font-bold">₹{parseFloat(item.current_bid).toLocaleString('en-IN')}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!item.is_winning && item.status === 'live' && (
                      <Link
                        to={`/auctions/${item.listing_id}`}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-coral text-white hover:bg-coral-hover shadow-sm"
                      >
                        Reclaim Lead &rarr;
                      </Link>
                    )}
                    <Link
                      to={`/auctions/${item.listing_id}`}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-forest-900 text-white hover:bg-forest-800"
                    >
                      View Auction
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WON AUCTIONS & DELIVERIES */}
      {currentTab === 'orders' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
          <h3 className="font-display font-bold text-lg text-forest-900">
            Won Auctions & Delivery Tracking
          </h3>

          <div className="space-y-4">
            {dashboardData?.orders?.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">No won auctions yet. Place competitive bids to win premium livestock and crops.</p>
              </div>
            ) : (
              dashboardData?.orders?.map((ord) => (
                <div key={ord.id} className="p-5 rounded-2xl bg-forest-50/50 border border-forest-900/10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-forest-900/10">
                    <div>
                      <span className="text-[10px] font-bold text-fresh uppercase tracking-wider block">
                        Order #{ord.id} • Escrow Guaranteed
                      </span>
                      <h4 className="font-bold text-sm text-forest-900">{ord.listing_title}</h4>
                      <p className="text-xs text-slate-500">Sold by {ord.farm_name || ord.seller_name} ({ord.seller_location})</p>
                    </div>

                    <div className="text-right">
                      <span className="font-display font-bold text-base text-forest-900 block">
                        ₹{parseFloat(ord.amount).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-slate-500">Payment in Escrow</span>
                    </div>
                  </div>

                  {/* Delivery Status Steps */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className={`p-2.5 rounded-xl border ${
                      ['processing', 'in_transit', 'delivered'].includes(ord.status)
                        ? 'bg-fresh/10 border-fresh text-fresh-dark font-bold'
                        : 'bg-gray-50 border-gray-200 text-slate-400'
                    }`}>
                      1. Auction Settled
                    </div>
                    <div className={`p-2.5 rounded-xl border ${
                      ['in_transit', 'delivered'].includes(ord.status)
                        ? 'bg-fresh/10 border-fresh text-fresh-dark font-bold'
                        : 'bg-gray-50 border-gray-200 text-slate-400'
                    }`}>
                      2. In Transit / Freight
                    </div>
                    <div className={`p-2.5 rounded-xl border ${
                      ord.status === 'delivered'
                        ? 'bg-fresh/10 border-fresh text-fresh-dark font-bold'
                        : 'bg-gray-50 border-gray-200 text-slate-400'
                    }`}>
                      3. Delivery Inspected
                    </div>
                  </div>

                  {ord.farm_latitude != null && ord.farm_longitude != null && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${ord.farm_latitude},${ord.farm_longitude}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-50"
                    >
                      <MapPin className="h-4 w-4 text-earth" /> Directions to farm pickup
                    </a>
                  )}

                  {ord.status === 'processing' && !ord.delivery_partner_id && (
                    <DeliveryDestinationForm order={ord} onSaved={fetchBuyerDashboard} />
                  )}

                  {ord.delivery_partner_id && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-fresh/20 bg-fresh/5 p-4">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider font-extrabold text-fresh-dark">Delivery partner assigned</span>
                          <p className="mt-1 text-sm font-bold text-forest-900">{ord.delivery_partner_name || 'FarmBid delivery partner'}{ord.delivery_partner_vehicle_type ? ` · ${ord.delivery_partner_vehicle_type}` : ''}</p>
                          {ord.delivery_partner_vehicle_registration && <p className="text-[11px] text-slate-500 mt-0.5">Vehicle {ord.delivery_partner_vehicle_registration}</p>}
                        </div>
                        {ord.delivery_partner_phone ? <a href={`tel:${ord.delivery_partner_phone}`} className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-white"><Phone className="w-4 h-4" />Call {ord.delivery_partner_phone}</a> : <span className="text-xs text-slate-500">Partner has not added a phone number.</span>}
                      </div>
                      {ord.dropoff_latitude != null && ord.dropoff_longitude != null && <DeliveryTrackingMap
                        orderId={ord.id}
                        pickupAddress={ord.farm_location}
                        pickupLatitude={ord.farm_latitude}
                        pickupLongitude={ord.farm_longitude}
                        dropoffAddress={ord.dropoff_address}
                        dropoffLatitude={ord.dropoff_latitude}
                        dropoffLongitude={ord.dropoff_longitude}
                        status={ord.status}
                      />}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs pt-1">
                    <span className="text-slate-600">
                      <strong>Tracking Number:</strong> {ord.tracking_number || 'Awaiting dispatch confirmation'}
                    </span>
                    <Link
                      to={`/messages?user=${ord.seller_id}`}
                      className="text-xs font-bold text-forest-900 hover:text-fresh underline"
                    >
                      Contact Seller Regarding Staging &rarr;
                    </Link>
                    {ord.status === 'in_transit' && <button onClick={async()=>{try{await api.put(`/dashboard/orders/${ord.id}/status`,{status:'delivered'});fetchBuyerDashboard();}catch(e){alert(e.response?.data?.error||'Could not confirm delivery.');}}} className="rounded-lg bg-forest-900 px-3 py-2 text-xs font-bold text-white">Confirm delivery received</button>}
                    {ord.status === 'delivered' && <span className="text-xs text-slate-500">Delivery confirmed</span>}
                  </div>
                  {ord.status === 'delivered' && !ord.reviewed_by_me && <TrustReviewForm orderId={ord.id} targetName={ord.farm_name || ord.seller_name} onSubmitted={fetchBuyerDashboard} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {currentTab === 'offers' && <div className="rounded-3xl bg-white p-6 space-y-4"><h3 className="font-bold text-lg">My price offers</h3>{offers.length===0?<p className="text-sm text-slate-500">No price offers yet.</p>:offers.map(o=><div key={o.id} className="rounded-xl border p-4 space-y-2"><div className="flex justify-between gap-2"><div><b>{o.listing_title}</b><p className="text-xs text-slate-500">{o.farm_name||o.seller_name} · {o.status}</p></div><b>INR {Number(o.counter_amount||o.offer_amount).toLocaleString('en-IN')}</b></div>{o.status==='countered'&&<div className="flex gap-2"><button onClick={async()=>{await api.post(`/offers/${o.id}/accept-counter`);fetchBuyerDashboard();api.get('/offers/buyer').then(r=>setOffers(r.data.offers||[]));}} className="rounded-lg bg-forest-900 px-3 py-2 text-xs text-white">Accept as public bid</button><button onClick={async()=>{await api.post(`/offers/${o.id}/decline-counter`);api.get('/offers/buyer').then(r=>setOffers(r.data.offers||[]));}} className="rounded-lg border px-3 py-2 text-xs">Decline counter</button></div>}<p className="text-[11px] text-slate-500">If accepted, this amount is submitted as a public auction bid.</p></div>)}</div>}

      {/* TAB 3: WISHLIST */}
      {currentTab === 'wishlist' && (
        <div className="space-y-4">
          <h3 className="font-display font-bold text-lg text-forest-900">
            Saved Auctions & Watchlist ({dashboardData?.wishlist?.length || 0})
          </h3>

          {dashboardData?.wishlist?.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-forest-900/10 space-y-2">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">Your wishlist is currently empty. Click the heart icon on any auction card to save it.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardData?.wishlist?.map((item) => (
                <AuctionCard
                  key={item.id}
                  listing={item}
                  onQuickBid={(listing) => setSelectedBidListing(listing)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: NOTIFICATIONS */}
      {currentTab === 'notifications' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-display font-bold text-base text-forest-900">
              Notification Activity
            </h3>
            <button
              onClick={markAllRead}
              className="text-xs font-bold text-fresh hover:underline"
            >
              Mark all as read
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {dashboardData?.notifications?.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No notifications yet.</p>
            ) : (
              dashboardData?.notifications?.map((notif) => (
                <div key={notif.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-forest-900">{notif.title}</h4>
                    <p className="text-slate-600 mt-0.5">{notif.message}</p>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {new Date(notif.created_at).toLocaleString()}
                    </span>
                  </div>
                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="text-xs font-bold text-fresh hover:underline shrink-0"
                    >
                      View &rarr;
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Quick Bid Modal */}
      {selectedBidListing && (
        <BidModal
          listing={selectedBidListing}
          isOpen={!!selectedBidListing}
          onClose={() => setSelectedBidListing(null)}
          onSuccess={() => fetchBuyerDashboard()}
        />
      )}
    </div>
  );
}
