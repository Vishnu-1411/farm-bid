import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin } from 'lucide-react';

const TAMIL_NADU_CENTER = [11.232, 77.106]; // Annur, Coimbatore district

export default function FarmLocationMap({ latitude, longitude, onChange, readOnly = false }) {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const [message, setMessage] = useState('Tap the map to mark the farm entrance or pickup point.');

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    if (!mapElement.current || mapRef.current) return undefined;
    const map = L.map(mapElement.current, { scrollWheelZoom: false, zoomControl: true })
      .setView(TAMIL_NADU_CENTER, 8);
    L.tileLayer(import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
    }).addTo(map);
    if (!readOnly) map.on('click', (event) => {
      const point = { latitude: Number(event.latlng.lat.toFixed(6)), longitude: Number(event.latlng.lng.toFixed(6)) };
      onChangeRef.current(point);
      setMessage('Farm location pinned. Buyers can open these exact coordinates.');
    });
    mapRef.current = map;
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [readOnly]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || latitude == null || longitude == null || latitude === '' || longitude === '') return;
    const point = [Number(latitude), Number(longitude)];
    if (!Number.isFinite(point[0]) || !Number.isFinite(point[1])) return;
    if (!markerRef.current) {
      markerRef.current = L.marker(point, { icon: L.divIcon({ className: '', html: '<div class="farmbid-map-pin"><span></span></div>', iconSize: [30, 38], iconAnchor: [15, 34] }) }).addTo(map);
    } else markerRef.current.setLatLng(point);
    map.setView(point, Math.max(map.getZoom(), 14));
  }, [latitude, longitude]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setMessage('Location services are not available in this browser.');
      return;
    }
    setMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const point = { latitude: Number(coords.latitude.toFixed(6)), longitude: Number(coords.longitude.toFixed(6)) };
      onChange(point);
      setMessage('Current location pinned. Adjust it on the map if needed.');
      mapRef.current?.setView([point.latitude, point.longitude], 16);
    }, () => setMessage('Could not access your location. Allow location access or tap the map to place the pin.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };

  return (
    <section className="rounded-2xl border border-forest-900/10 bg-white p-3 sm:p-4 space-y-2" aria-label="Farm pickup location map">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-forest-900">
          <MapPin className="h-4 w-4 text-earth" />
          <span className="text-xs font-bold">Exact farm pickup point</span>
        </div>
        {!readOnly && <button type="button" onClick={locateMe} className="inline-flex items-center gap-1.5 rounded-lg border border-forest-900/15 px-2.5 py-1.5 text-[11px] font-bold text-forest-900 hover:bg-forest-50">
          <LocateFixed className="h-3.5 w-3.5" /> Use my location
        </button>}
      </div>
      <div ref={mapElement} className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 sm:h-72" />
      {!readOnly && <p className="text-[11px] text-slate-500" aria-live="polite">{message}</p>}
      {latitude != null && longitude != null && latitude !== '' && longitude !== '' && (
        <p className="text-[10px] font-medium text-slate-500">{Number(latitude).toFixed(6)}, {Number(longitude).toFixed(6)}</p>
      )}
    </section>
  );
}
