import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  DollarSign,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Upload,
  Trash2,
  Edit,
  Truck,
  Users,
  Image,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import FarmLocationMap from '../components/common/FarmLocationMap';
import TrustReviewForm from '../components/common/TrustReviewForm';
import SaleReadinessChecklist from '../components/common/SaleReadinessChecklist';

function OfferRow({offer,onRefresh}) { const [counter,setCounter]=useState(offer.counter_amount||''),[error,setError]=useState(''); const act=async action=>{try{await api.post(`/offers/${offer.id}/respond`,{action,counter_amount:counter});onRefresh();}catch(e){setError(e.response?.data?.error||'Could not update offer.');}}; return <div className="rounded-xl border p-4 space-y-2"><div className="flex justify-between gap-2"><div><b>{offer.buyer_name}</b><p className="text-xs">{offer.listing_title} · {offer.status}</p><p className="text-[11px] text-slate-500">Buyer trust {offer.buyer_trust_rating == null ? 'New' : Number(offer.buyer_trust_rating).toFixed(1)+'/5'} · Honesty {offer.buyer_honesty_rating == null ? 'New' : Number(offer.buyer_honesty_rating).toFixed(1)+'/5'}</p></div><b>INR {Number(offer.status==='countered'?offer.counter_amount:offer.offer_amount).toLocaleString('en-IN')}</b></div>{offer.buyer_note&&<p className="text-xs text-slate-600">{offer.buyer_note}</p>}{['pending','countered'].includes(offer.status)&&<div className="flex flex-wrap gap-2"><button onClick={()=>act('accept')} className="rounded-lg bg-forest-900 px-3 py-2 text-xs text-white">Accept as public bid</button><input type="number" value={counter} onChange={e=>setCounter(e.target.value)} placeholder="Counter amount INR" className="rounded border px-2 text-xs"/><button onClick={()=>act('counter')} className="rounded-lg border px-3 py-2 text-xs">Counter</button><button onClick={()=>act('reject')} className="rounded-lg border px-3 py-2 text-xs">Decline</button></div>}{error&&<p className="text-xs text-red-600">{error}</p>}</div>; }

export default function SellerDashboard() {
  const { user, isSeller, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'overview';

  const [dashboardData, setDashboardData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Listing form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [newType, setNewType] = useState('livestock');
  const [qualityGrade, setQualityGrade] = useState('Good');
  const [offers, setOffers] = useState([]);
  const [newStartPrice, setNewStartPrice] = useState('');
  const [newReservePrice, setNewReservePrice] = useState('');
  const [newIncrement, setNewIncrement] = useState('50');
  const [newDurationDays, setNewDurationDays] = useState('3');
  const [newLocation, setNewLocation] = useState(user?.location || 'Tamil Nadu, India');
  const [farmLatitude, setFarmLatitude] = useState(user?.farm_latitude ?? '');
  const [farmLongitude, setFarmLongitude] = useState(user?.farm_longitude ?? '');
  const [selectedImages, setSelectedImages] = useState([]);
  const imageInputRef = useRef(null);
  const imagePreviews = useMemo(() => selectedImages.map((file) => ({ file, url: URL.createObjectURL(file) })), [selectedImages]);
  useEffect(() => () => imagePreviews.forEach(({ url }) => URL.revokeObjectURL(url)), [imagePreviews]);
  // Livestock fields
  const [animalBreed, setAnimalBreed] = useState('');
  const [animalAge, setAnimalAge] = useState('');
  const [animalGender, setAnimalGender] = useState('Male');
  const [animalWeight, setAnimalWeight] = useState('');
  const [animalHealth, setAnimalHealth] = useState('');
  const [animalVaccine, setAnimalVaccine] = useState('');
  // Produce fields
  const [produceVariety, setProduceVariety] = useState('');
  const [produceQty, setProduceQty] = useState('');
  const [produceUnit, setProduceUnit] = useState('kg');
  const [produceHarvest, setProduceHarvest] = useState('');
  const [produceFreshness, setProduceFreshness] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [organicCert, setOrganicCert] = useState('');

  const [creating, setCreating] = useState(false);
  const [formMsg, setFormMsg] = useState(null);
  const [formErr, setFormErr] = useState(null);

  // Verification request state
  const [docSubmitting, setDocSubmitting] = useState(false);
  const [docMsg, setDocMsg] = useState(null);

  useEffect(() => {
    fetchDashboard();
    fetchCategories();
    api.get('/offers/seller').then(r => setOffers(r.data.offers || [])).catch(() => {});
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/seller');
      setDashboardData(res.data);
    } catch (err) {
      console.error('Failed to load seller dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/listings/categories');
      setCategories(res.data.categories || []);
      if (res.data.categories?.length > 0 && !newCatId) {
        setNewCatId(String(res.data.categories[0].id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    if (selectedImages.length === 0) {
      setFormErr('Attach at least one clear product or livestock photo before publishing.');
      return;
    }
    if (farmLatitude === '' || farmLongitude === '') {
      setFormErr('Mark your exact farm pickup point on the map before publishing.');
      return;
    }
    setCreating(true);
    setFormMsg(null);
    setFormErr(null);

    const imageForm = new FormData();
    selectedImages.forEach((image) => imageForm.append('files', image));

    const now = new Date();
    const startTime = now.toISOString();
    const endTime = new Date(now.getTime() + parseInt(newDurationDays, 10) * 24 * 3600 * 1000).toISOString();

    const payload = {
      title: newTitle,
      description: newDesc,
      category_id: newCatId,
      type: newType,
      quality_grade: qualityGrade,
      location: newLocation,
      latitude: Number(farmLatitude),
      longitude: Number(farmLongitude),
      starting_price: parseFloat(newStartPrice),
      reserve_price: newReservePrice ? parseFloat(newReservePrice) : null,
      bid_increment: parseFloat(newIncrement),
      start_time: startTime,
      end_time: endTime,
      images: [],
      // Livestock attributes
      animal_breed: newType === 'livestock' ? animalBreed : null,
      animal_age: newType === 'livestock' ? animalAge : null,
      animal_gender: newType === 'livestock' ? animalGender : null,
      animal_weight: newType === 'livestock' ? animalWeight : null,
      animal_health_record: newType === 'livestock' ? animalHealth : null,
      animal_vaccination_status: newType === 'livestock' ? animalVaccine : null,
      // Produce attributes
      produce_variety: newType === 'produce' ? produceVariety : null,
      produce_quantity: newType === 'produce' ? produceQty : null,
      produce_unit: newType === 'produce' ? produceUnit : null,
      produce_harvest_date: newType === 'produce' ? produceHarvest : null,
      produce_freshness_duration: newType === 'produce' ? produceFreshness : null,
      is_organic_certified: newType === 'produce' ? isOrganic : false,
      organic_cert_details: newType === 'produce' && isOrganic ? organicCert : null
    };

    try {
      const uploadResponse = await api.post('/upload', imageForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const apiOrigin = /^https?:\/\//i.test(api.defaults.baseURL || '')
        ? new URL(api.defaults.baseURL).origin
        : window.location.origin;
      payload.images = (uploadResponse.data.urls || []).map((url) => new URL(url, apiOrigin).toString());
      if (payload.images.length === 0) throw new Error('Image upload did not return any files. Please try again.');
      await api.put('/auth/profile', {
        location: newLocation,
        farm_latitude: Number(farmLatitude),
        farm_longitude: Number(farmLongitude)
      });
      const res = await api.post('/listings', payload);
      setFormMsg('Auction listing created successfully and is now active!');
      // Reset form
      setNewTitle('');
      setNewDesc('');
      setNewStartPrice('');
      setSelectedImages([]);
      if (imageInputRef.current) imageInputRef.current.value = '';
      fetchDashboard();
      refreshUser();
      setTimeout(() => {
        setSearchParams({ tab: 'listings' });
        setFormMsg(null);
      }, 1500);
    } catch (err) {
      setFormErr(err.response?.data?.error || err.message || 'Failed to publish listing.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Are you sure you want to withdraw this listing?')) return;
    try {
      await api.delete(`/listings/${listingId}`);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.error || 'Cannot delete listing with active bids.');
    }
  };

  const handleUpdateTracking = async (orderId, newStatus, trackingNo) => {
    try {
      await api.put(`/dashboard/orders/${orderId}/status`, {
        status: newStatus,
        tracking_number: trackingNo
      });
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update order tracking.');
    }
  };

  const handleRequestVerification = async () => {
    setDocSubmitting(true);
    try {
      await api.post('/auth/verify-request', {
        verification_doc: '/docs/usda-farm-premises-id.pdf'
      });
      setDocMsg('Verification documentation submitted to FarmBid compliance.');
      fetchDashboard();
    } catch (e) {
      alert('Failed to submit documentation.');
    } finally {
      setDocSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-3">
        <div className="animate-spin w-8 h-8 border-4 border-fresh border-t-transparent rounded-full mx-auto" />
        <p className="text-xs text-slate-500">Loading Seller Dashboard...</p>
      </div>
    );
  }

  const stats = dashboardData?.stats || {
    totalListings: 0,
    activeAuctions: 0,
    completedAuctions: 0,
    totalEarnings: 0,
    totalBidsReceived: 0
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-forest-950 text-white rounded-3xl p-6 sm:p-8 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-fresh-light px-2.5 py-0.5 rounded-full bg-forest-900 border border-forest-800">
              Farmer Producer Hub
            </span>
            {user?.is_verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-fresh bg-fresh-muted/20 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Indian Farm
              </span>
            ) : (
              <span className="text-xs font-semibold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full">
                Verification Pending
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
            {user?.farm_name || `${user?.name}'s Ranch`}
          </h1>
          <p className="text-xs text-forest-200 mt-1">
            Manage your livestock cattle, flock auctions, farm harvests, and incoming live bids.
          </p>
        </div>

        <button
          onClick={() => setSearchParams({ tab: 'create' })}
          className="px-5 py-3 rounded-2xl text-xs font-bold bg-fresh hover:bg-fresh-dark text-white shadow-md flex items-center gap-2 shrink-0 active:scale-95 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Auction
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Active Auctions</span>
          <span className="text-2xl sm:text-3xl font-display font-extrabold text-coral">
            {stats.activeAuctions}
          </span>
          <span className="text-[10px] text-slate-500 block">Live bidding in progress</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Total Listings</span>
          <span className="text-2xl sm:text-3xl font-display font-extrabold text-forest-900">
            {stats.totalListings}
          </span>
          <span className="text-[10px] text-slate-500 block">Across all categories</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Bids Received</span>
          <span className="text-2xl sm:text-3xl font-display font-extrabold text-fresh-dark">
            {stats.totalBidsReceived}
          </span>
          <span className="text-[10px] text-slate-500 block">From verified buyers</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-1">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold block">Settled Earnings</span>
          <span className="text-2xl sm:text-3xl font-display font-extrabold text-forest-900">
            ₹{stats.totalEarnings.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-slate-500 block">Direct escrow payouts</span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-forest-900/10 pb-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', label: 'Overview & Bids', icon: LayoutDashboard },
          { id: 'listings', label: `My Listings (${dashboardData?.listings?.length || 0})`, icon: Package },
          { id: 'create', label: 'Create New Listing', icon: PlusCircle },
          { id: 'orders', label: `Orders & Dispatch (${dashboardData?.orders?.length || 0})`, icon: Truck },
          { id: 'offers', label: `Buyer Offers (${offers.filter(o => ['pending','countered'].includes(o.status)).length})`, icon: Users },
          { id: 'profile', label: 'Farm Verification', icon: ShieldCheck },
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

      {/* TAB 1: OVERVIEW */}
      {currentTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Active Listings Quick Glance */}
          <div className="bg-white rounded-3xl p-6 border border-forest-900/10 shadow-premium space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-display font-bold text-base text-forest-900">
                Active Live Auctions ({dashboardData?.listings?.filter(l => l.status === 'live').length})
              </h3>
              <button
                onClick={() => setSearchParams({ tab: 'create' })}
                className="text-xs font-bold text-fresh hover:underline"
              >
                + Add Listing
              </button>
            </div>

            <div className="space-y-3">
              {dashboardData?.listings?.filter(l => l.status === 'live').length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No active live auctions right now.</p>
              ) : (
                dashboardData?.listings?.filter(l => l.status === 'live').map((item) => (
                  <div key={item.id} className="p-3.5 rounded-2xl bg-forest-50/50 border border-forest-900/10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-forest-900 truncate">{item.title}</h4>
                      <p className="text-[11px] text-slate-500">{item.total_bids} bids placed • Ends {new Date(item.end_time).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display font-bold text-sm text-forest-900 block">
                        ₹{parseFloat(item.current_bid).toLocaleString('en-IN')}
                      </span>
                      <Link to={`/auctions/${item.id}`} className="text-[11px] font-bold text-fresh hover:underline">
                        View Live &rarr;
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Incoming Bids */}
          <div className="bg-white rounded-3xl p-6 border border-forest-900/10 shadow-premium space-y-4">
            <h3 className="font-display font-bold text-base text-forest-900 pb-2 border-b border-gray-100">
              Recent Incoming Bids ({dashboardData?.recentBids?.length || 0})
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto divide-y divide-gray-50">
              {dashboardData?.recentBids?.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No bids recorded on your listings yet.</p>
              ) : (
                dashboardData?.recentBids?.map((b) => (
                  <div key={b.id} className="pt-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-forest-900 block">{b.bidder_name}</span>
                      <span className="text-[11px] text-slate-500 line-clamp-1">on "{b.listing_title}"</span>
                      <span className="text-[10px] text-gray-400">
                        {new Date(b.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-display font-bold text-sm text-coral block">
                        ₹{parseFloat(b.amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY LISTINGS */}
      {currentTab === 'listings' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-forest-900">
              Manage Your Agricultural Inventory
            </h3>
            <button
              onClick={() => setSearchParams({ tab: 'create' })}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-fresh text-white hover:bg-fresh-dark flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Auction
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-forest-50/70 text-forest-900 font-bold uppercase tracking-wider text-[10px] border-b border-forest-900/10">
                <tr>
                  <th className="p-3.5">Listing Title</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Current / Final Bid</th>
                  <th className="p-3.5">Bids</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Auction End</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dashboardData?.listings?.map((l) => (
                  <tr key={l.id} className="hover:bg-forest-50/30 transition-colors">
                    <td className="p-3.5 font-bold text-forest-900 max-w-xs truncate">
                      {l.title}
                    </td>
                    <td className="p-3.5 text-slate-600 capitalize">
                      {l.category_name || l.type}
                    </td>
                    <td className="p-3.5 font-display font-bold text-forest-900">
                      ₹{parseFloat(l.current_bid).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5 text-slate-600">
                      {l.total_bids} bids
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        l.status === 'live'
                          ? 'bg-coral-light text-coral'
                          : l.status === 'completed'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {l.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500">
                      {new Date(l.end_time).toLocaleDateString()}
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <Link
                        to={`/auctions/${l.id}`}
                        className="inline-flex p-1.5 rounded-lg text-forest-800 hover:bg-forest-100"
                        title="View Auction"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteListing(l.id)}
                        className="inline-flex p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CREATE LISTING */}
      {currentTab === 'create' && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-forest-900/10 shadow-premium max-w-3xl mx-auto space-y-6">
          <div>
            <h3 className="font-display font-bold text-xl text-forest-900">
              Publish New Agricultural Auction
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Provide complete animal welfare disclosures or harvest certifications.
            </p>
          </div>

          {formMsg && (
            <div className="p-3 bg-fresh-muted text-fresh-dark text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{formMsg}</span>
            </div>
          )}

          {formErr && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErr}</span>
            </div>
          )}

          <form onSubmit={handleCreateListing} className="space-y-5">
            {/* Type Switcher */}
            <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl text-xs font-bold">
              <button
                type="button"
                onClick={() => { setNewType('livestock'); setQualityGrade('Good'); }}
                className={`py-2 rounded-xl transition-all ${
                  newType === 'livestock' ? 'bg-forest-900 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Livestock Auction (Cattle, Sheep, Goats, Poultry)
              </button>
              <button
                type="button"
                onClick={() => { setNewType('produce'); setQualityGrade('Grade A'); }}
                className={`py-2 rounded-xl transition-all ${
                  newType === 'produce' ? 'bg-fresh text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Fresh Farm Produce (Fruits, Vegetables, Crops)
              </button>
            </div>

            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Auction Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kangayam breeding bull"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Category
                </label>
                <select
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  className="w-full p-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-bold text-forest-900 block mb-1">
                Detailed Product & Genetic Description
              </label>
              <textarea
                rows={3}
                required
                placeholder="Disclose temperament, EPD metrics, maternal traits, feed regimen, or storage specifics..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full p-3 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh resize-none"
              />
            </div>

            {/* DYNAMIC CATEGORY FIELDS */}
            {newType === 'livestock' ? (
              <div className="p-4 bg-forest-50/60 rounded-2xl border border-forest-900/10 space-y-3">
                <span className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
                  Livestock Veterinary & Pedigree Attributes
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Breed</label>
                    <input
                      type="text"
                      placeholder="e.g. Kangayam"
                      value={animalBreed}
                      onChange={(e) => setAnimalBreed(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Age</label>
                    <input
                      type="text"
                      placeholder="e.g. 24 Months"
                      value={animalAge}
                      onChange={(e) => setAnimalAge(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Health record or health disclosure</label>
                    <textarea rows={2} placeholder="Describe current health and any available veterinary record" value={animalHealth} onChange={(e) => setAnimalHealth(e.target.value)} className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs resize-y" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Gender</label>
                    <select
                      value={animalGender}
                      onChange={(e) => setAnimalGender(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    >
                      <option value="Male (Bull / Ram / Buck)">Male</option>
                      <option value="Female (Heifer / Ewe / Doe)">Female</option>
                      <option value="Pair (Cow-Calf / Breeding Pair)">Pair</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Weight</label>
                    <input
                      type="text"
                      placeholder="e.g. 1,850 lbs"
                      value={animalWeight}
                      onChange={(e) => setAnimalWeight(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Vaccinations</label>
                    <input
                      type="text"
                      placeholder="e.g. BVD Negative, 8-Way Clostridial, Bangs vaccinated"
                      value={animalVaccine}
                      onChange={(e) => setAnimalVaccine(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-fresh-muted/50 rounded-2xl border border-fresh/20 space-y-3">
                <span className="text-xs font-bold text-forest-900 uppercase tracking-wider block">
                  Fresh Produce & Harvest Attributes
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Variety</label>
                    <input
                      type="text"
                      placeholder="e.g. Salem mango"
                      value={produceVariety}
                      onChange={(e) => setProduceVariety(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Lot Quantity</label>
                    <input
                      type="text"
                      placeholder="e.g. 1,000"
                      value={produceQty}
                      onChange={(e) => setProduceQty(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Unit</label>
                    <select
                      value={produceUnit}
                      onChange={(e) => setProduceUnit(e.target.value)}
                      className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs"
                    >
                      <option value="kg">kg (Kilograms)</option>
                      <option value="Tons">Tons</option>
                      <option value="Crates">Crates</option>
                      <option value="Boxes">Boxes</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Harvest date</label>
                    <input type="text" placeholder="e.g. Harvested 3 Dec 2026" value={produceHarvest} onChange={(e) => setProduceHarvest(e.target.value)} className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">Handling or shelf-life details</label>
                    <input type="text" placeholder="e.g. Kept shaded; best used within 5 days" value={produceFreshness} onChange={(e) => setProduceFreshness(e.target.value)} className="w-full p-2 bg-white border border-forest-900/15 rounded-xl text-xs" />
                  </div>
                  <div className="sm:col-span-3 flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="isOrg"
                      checked={isOrganic}
                      onChange={(e) => setIsOrganic(e.target.checked)}
                      className="rounded text-fresh focus:ring-fresh"
                    />
                    <label htmlFor="isOrg" className="text-xs font-semibold text-slate-700 cursor-pointer">
                      Indian Organic Certification
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-forest-900/10 bg-forest-50/50 p-3"><label className="text-xs font-bold text-forest-900">Quality grade</label><select required value={qualityGrade} onChange={e=>setQualityGrade(e.target.value)} className="mt-1 w-full rounded-lg border p-2 text-xs">{(newType === 'livestock' ? ['Excellent','Very Good','Good'] : ['Grade A','Grade B','Standard']).map(g=><option key={g}>{g}</option>)}</select><p className="mt-1 text-[11px] text-slate-500">Set your opening rate based on this declared quality. The declared minimum selling price is the reserve for a sale.</p></div>
            {/* Pricing & Duration */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">Quality-based opening rate (INR)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1500"
                  value={newStartPrice}
                  onChange={(e) => setNewStartPrice(e.target.value)}
                  className="w-full p-2 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">Minimum selling price (INR, optional)</label>
                <input type="number" min={newStartPrice || 1} step="0.01" placeholder="At least opening rate" value={newReservePrice} onChange={e=>setNewReservePrice(e.target.value)} className="w-full p-2 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs font-bold" />
              </div>
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">Min Bid Increment (INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={newIncrement}
                  onChange={(e) => setNewIncrement(e.target.value)}
                  className="w-full p-2 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">Auction Duration</label>
                <select
                  value={newDurationDays}
                  onChange={(e) => setNewDurationDays(e.target.value)}
                  className="w-full p-2 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs font-bold"
                >
                  <option value="1">24 Hours (Fast Bid)</option>
                  <option value="2">2 Days</option>
                  <option value="3">3 Days (Standard)</option>
                  <option value="5">5 Days</option>
                  <option value="7">7 Days</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">Farm Location</label>
                <input
                  type="text"
                  placeholder="City, State"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full p-2 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs"
                />
              </div>
            </div>

            <FarmLocationMap
              latitude={farmLatitude}
              longitude={farmLongitude}
              onChange={({ latitude, longitude }) => {
                setFarmLatitude(latitude);
                setFarmLongitude(longitude);
              }}
            />

            {/* Product image attachments */}
            <section className="rounded-2xl border border-forest-900/10 bg-white p-4 space-y-3">
              <div>
                <label htmlFor="listing-image-files" className="text-xs font-bold text-forest-900 block">Product photos <span className="text-coral">*</span></label>
                <p className="text-[11px] text-slate-500 mt-1">Attach up to 8 clear JPG, PNG, or WEBP photos. Maximum 10 MB per image.</p>
              </div>
              <input
                ref={imageInputRef}
                id="listing-image-files"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                required={selectedImages.length === 0}
                onChange={(e) => {
                  const incoming = Array.from(e.target.files || []);
                  e.target.value = '';
                  const invalid = incoming.find((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024);
                  if (invalid) {
                    setFormErr(`${invalid.name} is not a supported image or exceeds 10 MB.`);
                    return;
                  }
                  setFormErr(null);
                  const combined = [...selectedImages, ...incoming];
                  if (combined.length > 8) setFormMsg('FarmBid accepts up to 8 photos per listing. Extra files were not added.');
                  else setFormMsg(null);
                  setSelectedImages(combined.slice(0, 8));
                }}
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-forest-900 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white hover:file:bg-forest-800"
              />
              {selectedImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {imagePreviews.map(({ file, url }, index) => (
                    <div key={`${file.name}-${file.lastModified}-${index}`} className="relative overflow-hidden rounded-xl border border-forest-900/10 bg-forest-50">
                      <img src={url} alt={file.name} className="w-full h-28 object-cover" />
                      <p className="px-2 py-1.5 text-[10px] text-slate-600 truncate">{file.name}</p>
                      <button type="button" onClick={() => setSelectedImages((current) => current.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`} className="absolute top-1.5 right-1.5 rounded-full bg-white/95 p-1.5 text-red-600 shadow hover:bg-red-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-forest-900/20 bg-forest-50/50 px-3 py-4 text-xs text-slate-500"><Image className="w-4 h-4 text-forest-700" />Choose photos to preview them here.</div>
              )}
              <p className="text-[10px] text-slate-500">Use your own photos of the exact product or animals being listed. Uploaded images will appear on the auction.</p>
            </section>

            <SaleReadinessChecklist listing={{
              type: newType, description: newDesc, quality_grade: qualityGrade,
              images: selectedImages.length ? ['/selected-product-photo'] : [], latitude: farmLatitude, longitude: farmLongitude,
              animal_breed: animalBreed, animal_age: animalAge, animal_vaccination_status: animalVaccine,
              animal_health_record: animalHealth, produce_variety: produceVariety, produce_quantity: produceQty,
              produce_harvest_date: produceHarvest, produce_freshness_duration: produceFreshness,
            }} compact />

            <button
              type="submit"
              disabled={creating}
              className="w-full py-3.5 rounded-2xl text-xs font-extrabold text-white bg-fresh hover:bg-fresh-dark shadow-md disabled:opacity-50 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {creating ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  Publish Live Auction to Marketplace
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: ORDERS & DISPATCH */}
      {currentTab === 'orders' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium space-y-6">
          <h3 className="font-display font-bold text-lg text-forest-900">
            Sold Auctions & Escrow Dispatch Orders
          </h3>

          <div className="space-y-4">
            {dashboardData?.orders?.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No completed orders yet.</p>
            ) : (
              dashboardData?.orders?.map((ord) => (
                <div key={ord.id} className="p-5 rounded-2xl bg-forest-50/50 border border-forest-900/10 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-forest-900/10">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-forest-700 tracking-wider">
                        Order #{ord.id} • Winning Bid Settlement
                      </span>
                      <h4 className="font-bold text-sm text-forest-900">{ord.listing_title}</h4>
                    </div>
                    <div className="text-right">
                      <span className="font-display font-bold text-base text-forest-900">
                        ₹{parseFloat(ord.amount).toLocaleString('en-IN')}
                      </span>
                      <span className="block text-[10px] font-bold text-fresh">In Escrow Protection</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block">Buyer Delivery Info:</span>
                      <span className="font-bold text-forest-900 block">{ord.buyer_name} ({ord.buyer_phone || 'Phone verified'})</span>
                      <span className="text-slate-600 block">{ord.dropoff_address || ord.shipping_address || 'Buyer has not pinned a delivery destination yet'}</span>
                      {ord.delivery_partner_id && <span className="text-fresh-dark block mt-2">Delivery partner: {ord.delivery_partner_name} · {ord.delivery_partner_vehicle_type}{ord.delivery_partner_phone && <> · <a href={`tel:${ord.delivery_partner_phone}`} className="underline">{ord.delivery_partner_phone}</a></>}</span>}
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 font-semibold block">Fulfillment Status:</span>
                      <div className="flex items-center gap-2">
                        {ord.status === 'delivered' ? <span className="text-xs font-bold text-fresh-dark">Buyer confirmed delivery</span> : <select
                          value={ord.status}
                          onChange={(e) => handleUpdateTracking(ord.id, e.target.value, ord.tracking_number)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg border border-forest-900/15 bg-white text-forest-900 cursor-pointer"
                        >
                          <option value="processing">Processing Order</option>
                          <option value="in_transit">In Transit / Dispatched</option>
                        </select>}
                        <span className="text-[11px] text-slate-500 font-medium">Tracking: {ord.tracking_number}</span>
                      </div>
                    </div>
                  </div>
                  {ord.status === 'delivered' && !ord.reviewed_by_me && <TrustReviewForm orderId={ord.id} targetName={ord.buyer_name} onSubmitted={fetchDashboard} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {currentTab === 'offers' && <div className="rounded-3xl bg-white p-6 space-y-4"><h3 className="font-bold text-lg">Buyer price offers</h3>{offers.length===0?<p className="text-sm text-slate-500">No offers on your auctions yet.</p>:offers.map(o=><OfferRow key={o.id} offer={o} onRefresh={()=>api.get('/offers/seller').then(r=>setOffers(r.data.offers||[]))}/>)}</div>}

      {/* TAB 5: FARM VERIFICATION */}
      {currentTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-900/10 shadow-premium max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-fresh/10 text-fresh flex items-center justify-center mx-auto border-2 border-fresh">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="font-display font-bold text-xl text-forest-900">
              Seller Credential Verification
            </h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Verified farms receive the green trusted badge, priority marketplace placement, and direct buyer trust.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-forest-50/70 border border-forest-900/10 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-forest-900">Current Status:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                user?.is_verified ? 'bg-fresh text-white' : 'bg-amber-100 text-amber-800'
              }`}>
                {user?.is_verified ? 'Verified Producer' : 'Pending Review'}
              </span>
            </div>

            {docMsg && (
              <p className="text-xs text-fresh font-semibold">{docMsg}</p>
            )}

            {!user?.is_verified && (
              <button
                onClick={handleRequestVerification}
                disabled={docSubmitting}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-forest-900 hover:bg-forest-800 transition-colors flex items-center justify-center gap-2"
              >
                {docSubmitting ? 'Submitting...' : 'Upload Farm / Livestock Health Documents'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
