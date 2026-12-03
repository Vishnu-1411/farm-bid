import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../../services/api';
import { MapPin, Navigation, Truck } from 'lucide-react';

const DEFAULT_CENTER = [11.232, 77.106];
const point = (lat, lng) => lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) ? [Number(lat), Number(lng)] : null;
const popupText = (text) => { const node = L.DomUtil.create('div'); node.textContent = text; return node; };
const markerIcon = (color, glyph) => L.divIcon({
  className: '',
  html: `<div style="width:32px;height:32px;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};box-shadow:0 2px 8px #122b2380;display:grid;place-items:center;color:#fff;font-size:13px;font-weight:800"><span style="transform:rotate(45deg)">${glyph}</span></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 28]
});

export default function DeliveryTrackingMap({ orderId, pickupAddress, pickupLatitude, pickupLongitude, dropoffAddress, dropoffLatitude, dropoffLongitude, status }) {
  const elementRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const [tracking, setTracking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await api.get(`/delivery/orders/${orderId}/tracking`);
        if (active) { setTracking(response.data.tracking); setError(''); }
      } catch {
        if (active) setError('Live delivery location is temporarily unavailable.');
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [orderId]);

  useEffect(() => {
    if (!elementRef.current || mapRef.current) return undefined;
    const map = L.map(elementRef.current, { scrollWheelZoom: false }).setView(DEFAULT_CENTER, 7);
    L.tileLayer(import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
    }).addTo(map);
    mapRef.current = map;
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => { window.clearTimeout(timer); map.remove(); mapRef.current = null; markersRef.current = {}; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const current = tracking || {};
    const locations = [
      { key: 'pickup', coords: point(pickupLatitude, pickupLongitude), title: `Pickup · ${pickupAddress || 'Farm'}`, icon: markerIcon('#b46a37', 'P') },
      { key: 'dropoff', coords: point(dropoffLatitude, dropoffLongitude), title: `Delivery · ${dropoffAddress || 'Buyer'}`, icon: markerIcon('#e2573f', 'D') },
      { key: 'driver', coords: point(current.delivery_latitude, current.delivery_longitude), title: 'Delivery partner live location', icon: markerIcon('#123d2a', '🚚') }
    ].filter((item) => item.coords);
    for (const key of Object.keys(markersRef.current)) {
      if (!locations.some((item) => item.key === key)) { markersRef.current[key].remove(); delete markersRef.current[key]; }
    }
    locations.forEach((item) => {
      if (!markersRef.current[item.key]) markersRef.current[item.key] = L.marker(item.coords, { icon: item.icon }).addTo(map).bindPopup(popupText(item.title));
      else markersRef.current[item.key].setLatLng(item.coords);
    });
    const coords = locations.map((item) => item.coords);
    if (coords.length) {
      if (coords.length === 1) map.setView(coords[0], 14);
      else map.fitBounds(L.latLngBounds(coords), { padding: [32, 32], maxZoom: 13 });
    }
  }, [tracking, pickupAddress, pickupLatitude, pickupLongitude, dropoffAddress, dropoffLatitude, dropoffLongitude]);

  const driver = point(tracking?.delivery_latitude, tracking?.delivery_longitude);
  const destination = point(dropoffLatitude, dropoffLongitude);
  const directionUrl = destination
    ? `https://www.google.com/maps/dir/?api=1&${driver ? `origin=${encodeURIComponent(driver.join(','))}&` : ''}destination=${encodeURIComponent(destination.join(','))}`
    : null;

  return (
    <section className="rounded-2xl border border-forest-900/10 bg-white p-4 space-y-3" aria-label="Live delivery map">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-forest-900"><MapPin className="h-4 w-4 text-coral" /><h4 className="text-sm font-bold">Delivery map</h4></div>
        <span className="text-[11px] text-slate-500">{driver && tracking?.delivery_location_updated_at ? `Updated ${new Date(tracking.delivery_location_updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : status === 'in_transit' ? 'Waiting for partner location' : 'Pickup and destination'}</span>
      </div>
      <div ref={elementRef} className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 sm:h-72" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600">
        <span className="flex gap-2"><MapPin className="w-3.5 h-3.5 text-earth shrink-0" />Pickup: {pickupAddress || 'Farm'} </span>
        <span className="flex gap-2"><MapPin className="w-3.5 h-3.5 text-coral shrink-0" />Drop-off: {dropoffAddress || 'Buyer location'}</span>
        <span className="flex gap-2"><Truck className="w-3.5 h-3.5 text-forest-800 shrink-0" />{driver ? 'Partner location shared' : 'Partner location not shared yet'}</span>
      </div>
      {error && <p className="text-xs text-amber-700" role="status">{error}</p>}
      {directionUrl && <a href={directionUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-50"><Navigation className="h-4 w-4" />Open directions</a>}
      {pickupLatitude != null && dropoffLatitude != null && <p className="text-[10px] text-slate-400">Map markers show the pickup, delivery destination and last shared partner position. Google Maps opens road directions.</p>}
    </section>
  );
}
