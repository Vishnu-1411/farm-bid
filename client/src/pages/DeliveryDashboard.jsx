import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LocateFixed, MapPin, Navigation, Package, Phone, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = (value) => value * Math.PI / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export default function DeliveryDashboard() {
  const { user, isAuthenticated, isDeliveryPartner } = useAuth();
  const [jobs, setJobs] = useState({ availableJobs: [], assignedJobs: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [verified, setVerified] = useState(null);
  const [sharing, setSharing] = useState(() => new Set());
  const [driverPoint, setDriverPoint] = useState(null);
  const [message, setMessage] = useState('');
  const watchIds = useRef(new Map());
  const lastSent = useRef(new Map());

  const loadJobs = useCallback(async () => {
    try {
      const response = await api.get('/delivery/jobs');
      setVerified(response.data.verified === true);
      setJobs({ availableJobs: response.data.availableJobs || [], assignedJobs: response.data.assignedJobs || [] });
      setMessage('');
    } catch (error) {
      if (error.response?.status === 403) setVerified(false);
      setMessage(error.response?.data?.error || 'Could not load delivery requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    const timer = window.setInterval(loadJobs, 20000);
    return () => window.clearInterval(timer);
  }, [loadJobs]);

  useEffect(() => () => watchIds.current.forEach((watchId) => navigator.geolocation?.clearWatch(watchId)), []);

  const sortedAvailable = useMemo(() => [...jobs.availableJobs].sort((a, b) => {
    if (!driverPoint) return new Date(a.created_at) - new Date(b.created_at);
    const d1 = distanceKm(driverPoint, a.pickup_latitude == null ? null : { latitude: Number(a.pickup_latitude), longitude: Number(a.pickup_longitude) });
    const d2 = distanceKm(driverPoint, b.pickup_latitude == null ? null : { latitude: Number(b.pickup_latitude), longitude: Number(b.pickup_longitude) });
    return (d1 ?? Infinity) - (d2 ?? Infinity);
  }), [jobs.availableJobs, driverPoint]);

  useEffect(() => {
    const activeIds = new Set(jobs.assignedJobs.filter((job) => job.status === 'in_transit').map((job) => job.order_id));
    for (const [orderId, watchId] of watchIds.current.entries()) {
      if (!activeIds.has(orderId)) {
        navigator.geolocation?.clearWatch(watchId);
        watchIds.current.delete(orderId);
        setSharing((current) => { const next = new Set(current); next.delete(orderId); return next; });
      }
    }
  }, [jobs.assignedJobs]);

  if (!isAuthenticated) return <Navigate to="/login?role=delivery_partner" replace />;
  if (!isDeliveryPartner) return <Navigate to={user?.role === 'seller' ? '/dashboard/seller' : '/dashboard/buyer'} replace />;

  const findNearbyJobs = () => {
    if (!navigator.geolocation) { setMessage('Location access is not available in this browser.'); return; }
    setMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setDriverPoint({ latitude: coords.latitude, longitude: coords.longitude });
      setMessage('Nearby jobs are sorted from your current location.');
    }, () => setMessage('Allow location access to sort jobs by distance, or browse the full list.'), { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  };

  const claimJob = async (orderId) => {
    setBusyId(orderId);
    try { await api.post(`/delivery/orders/${orderId}/claim`); await loadJobs(); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not accept this job.'); }
    finally { setBusyId(null); }
  };

  const startDelivery = async (orderId) => {
    setBusyId(orderId);
    try { await api.post(`/delivery/orders/${orderId}/start`); await loadJobs(); setMessage('Delivery started. Enable location sharing to let the buyer track the order.'); }
    catch (error) { setMessage(error.response?.data?.error || 'Could not start this delivery.'); }
    finally { setBusyId(null); }
  };

  const startSharing = (orderId) => {
    if (watchIds.current.has(orderId)) return;
    if (!navigator.geolocation) { setMessage('Location sharing is not supported by this browser.'); return; }
    setMessage('Waiting for location permission…');
    const lastSentAt = lastSent.current;
    const watchId = navigator.geolocation.watchPosition(async ({ coords }) => {
      const now = Date.now();
      if (now - (lastSentAt.get(orderId) || 0) < 8000) return;
      lastSentAt.set(orderId, now);
      const position = { latitude: Number(coords.latitude.toFixed(6)), longitude: Number(coords.longitude.toFixed(6)) };
      setDriverPoint(position);
      try {
        await api.put(`/delivery/orders/${orderId}/location`, position);
        setSharing((current) => new Set(current).add(orderId));
        setMessage('Your live location is being shared with this order’s buyer.');
      } catch (error) {
        setMessage(error.response?.data?.error || 'Could not share your location.');
      }
    }, () => setMessage('Location permission was not granted. Enable it to share your live position.'), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
    watchIds.current.set(orderId, watchId);
  };

  const stopSharing = (orderId) => {
    const watchId = watchIds.current.get(orderId);
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    watchIds.current.delete(orderId);
    setSharing((current) => { const next = new Set(current); next.delete(orderId); return next; });
    setMessage('Live location sharing stopped.');
  };

  const locationLink = (latitude, longitude) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${latitude},${longitude}`)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      <section className="rounded-3xl bg-forest-950 p-6 sm:p-8 text-white shadow-premium flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4"><div className="w-12 h-12 rounded-2xl bg-coral/15 text-coral flex items-center justify-center"><Truck className="w-6 h-6" /></div><div><span className="text-[11px] uppercase tracking-wider font-extrabold text-fresh-light">FarmBid Delivery Network</span><h1 className="mt-1 text-2xl font-display font-extrabold">Welcome, {user?.name}</h1><p className="mt-1 text-xs text-forest-200">{user?.vehicle_type || 'Delivery partner'}{user?.vehicle_registration ? ` · ${user.vehicle_registration}` : ''} · {user?.location || 'Tamil Nadu'}</p></div></div>
        <button onClick={findNearbyJobs} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-xs font-bold hover:bg-white/15"><LocateFixed className="w-4 h-4" />Find nearby jobs</button>
      </section>

      {verified === false && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 space-y-2"><h2 className="font-bold text-amber-950">Delivery partner verification pending</h2><p className="text-xs leading-relaxed text-amber-900">FarmBid reviews your contact number and vehicle registration before showing customer addresses or unlocking delivery jobs. Your profile is not verified yet. Please contact support@farmbid.in if you need help.</p></div>}

      {message && <p role="status" className={`rounded-xl px-4 py-3 text-xs ${message.includes('Could not') || message.includes('not granted') ? 'bg-amber-50 text-amber-800' : 'bg-fresh/10 text-forest-800'}`}>{message}</p>}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="font-display text-xl font-extrabold text-forest-900">Available nearby deliveries</h2><p className="text-xs text-slate-500 mt-1">Orders appear after the buyer pins a delivery destination.</p></div><span className="text-xs font-bold text-fresh">{sortedAvailable.length} open jobs</span></div>
        {loading ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading delivery jobs…</p> : sortedAvailable.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">No delivery requests are ready yet. Check back soon.</p> : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {sortedAvailable.map((job) => {
              const km = driverPoint && distanceKm(driverPoint, { latitude: Number(job.pickup_latitude), longitude: Number(job.pickup_longitude) });
              return <article key={job.order_id} className="rounded-2xl border border-forest-900/10 bg-white p-5 space-y-4 shadow-sm">
                <div className="flex justify-between gap-3"><div className="min-w-0"><span className="text-[10px] uppercase tracking-wider font-bold text-fresh">Delivery request · Order #{job.order_id}</span><h3 className="mt-1 font-bold text-forest-900">{job.listing_title}</h3><p className="text-xs text-slate-500 mt-1">{job.listing_type === 'livestock' ? 'Livestock delivery' : 'Farm produce delivery'}{km != null ? ` · Pickup ${km.toFixed(1)} km away` : ''}</p></div><Package className="w-5 h-5 text-coral shrink-0" /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-forest-50/70 p-3"><b className="text-forest-900 block">Pickup</b><span className="text-slate-600">{job.pickup_address} · {job.seller_name}</span></div><div className="rounded-xl bg-coral/5 p-3"><b className="text-forest-900 block">Delivery area</b><span className="text-slate-600">{job.dropoff_area || 'Exact address shown after acceptance'}</span><span className="block text-[10px] text-slate-400 mt-1">Full buyer address and phone are shared only after you accept.</span></div></div>
                <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm font-extrabold text-forest-900">Winning order · ₹{Number(job.amount).toLocaleString('en-IN')}</span><a href={locationLink(job.pickup_latitude, job.pickup_longitude)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-forest-800"><Navigation className="w-3.5 h-3.5" />Pickup directions</a></div>
                <button disabled={busyId === job.order_id} onClick={() => claimJob(job.order_id)} className="w-full rounded-xl bg-forest-900 px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{busyId === job.order_id ? 'Accepting…' : 'Accept delivery job'}</button>
              </article>;
            })}
          </div>
        )}
      </section>

      <section className="space-y-4"><div><h2 className="font-display text-xl font-extrabold text-forest-900">My deliveries</h2><p className="text-xs text-slate-500 mt-1">The buyer can see your verified contact number after you accept.</p></div>
        {jobs.assignedJobs.length === 0 ? <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">You have not accepted a delivery yet.</p> : <div className="space-y-4">{jobs.assignedJobs.map((job) => <article key={job.order_id} className="rounded-2xl border border-forest-900/10 bg-white p-5 space-y-4">
          <div className="flex flex-wrap justify-between gap-3"><div><span className="text-[10px] uppercase tracking-wider font-bold text-fresh">Order #{job.order_id} · {job.status.replace('_', ' ')}</span><h3 className="mt-1 font-bold text-forest-900">{job.listing_title}</h3><p className="text-xs text-slate-500">{job.pickup_address} → {job.dropoff_address}</p></div><span className="font-bold text-forest-900">₹{Number(job.amount).toLocaleString('en-IN')}</span></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-forest-50/60 p-4 text-xs"><div><b className="block text-forest-900">Buyer</b>{job.buyer_name}<a className="ml-2 inline-flex items-center gap-1 font-bold text-fresh" href={`tel:${job.buyer_phone}`}><Phone className="w-3.5 h-3.5" />{job.buyer_phone || 'Phone unavailable'}</a></div><div><b className="block text-forest-900">Seller</b>{job.seller_name}<a className="ml-2 inline-flex items-center gap-1 font-bold text-fresh" href={`tel:${job.seller_phone}`}><Phone className="w-3.5 h-3.5" />{job.seller_phone || 'Phone unavailable'}</a></div></div>
          <div className="flex flex-wrap gap-2"><a href={locationLink(job.pickup_latitude, job.pickup_longitude)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900"><MapPin className="w-4 h-4" />Pickup map</a><a href={locationLink(job.dropoff_latitude, job.dropoff_longitude)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900"><Navigation className="w-4 h-4" />Drop-off map</a></div>
          {job.status === 'processing' ? <button disabled={busyId === job.order_id} onClick={() => startDelivery(job.order_id)} className="rounded-xl bg-coral px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{busyId === job.order_id ? 'Starting…' : 'Start delivery'}</button> : <div className="flex flex-wrap items-center gap-2">{sharing.has(job.order_id) ? <button onClick={() => stopSharing(job.order_id)} className="rounded-xl border border-forest-900/15 px-4 py-2.5 text-xs font-bold text-forest-900">Stop live location sharing</button> : <button onClick={() => startSharing(job.order_id)} className="rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-white">Share live location with buyer</button>}<span className="inline-flex items-center gap-1 text-[11px] text-fresh-dark"><CheckCircle2 className="w-4 h-4" />Buyer can confirm delivery when received</span></div>}
          {job.status === 'in_transit' && <p className="text-[11px] text-slate-500">Location sharing only runs while this page is open. Keep the dashboard open during the trip.</p>}
        </article>)}</div>}
      </section>

      <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-900"><AlertCircle className="w-4 h-4 shrink-0" />FarmBid shares your live device location only after you choose “Share live location with buyer.” You can stop sharing at any time. Keep your phone number and vehicle details current in your account.</p>
      <div className="text-center"><Link to="/settings" className="text-xs font-bold text-forest-700 underline">Account settings</Link></div>
    </div>
  );
}
