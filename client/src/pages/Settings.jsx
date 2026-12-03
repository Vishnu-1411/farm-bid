import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bell, Check, CheckCheck, ChevronRight, CircleHelp, Contrast, Eye, Globe2, LockKeyhole, LogOut, Mail, MapPin, MessageSquare, ShieldCheck, UserRound, VolumeX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';

const sections = [
  { id: 'account', label: 'Account & security', hint: 'Sign-in & recovery', icon: LockKeyhole },
  { id: 'notifications', label: 'Notification centre', hint: 'Updates and activity', icon: Bell },
  { id: 'appearance', label: 'Appearance & accessibility', hint: 'Language and display', icon: Eye },
  { id: 'privacy', label: 'Privacy & permissions', hint: 'Location and data', icon: ShieldCheck },
  { id: 'help', label: 'Help & feedback', hint: 'Support and questions', icon: CircleHelp },
];

const readPreference = (key, fallback) => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};

export default function Settings() {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = sections.some((section) => section.id === searchParams.get('section')) ? searchParams.get('section') : 'account';
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');
  const [fontScale, setFontScale] = useState(() => readPreference('farmbid-font-scale', '100'));
  const [reducedMotion, setReducedMotion] = useState(() => readPreference('farmbid-reduced-motion', 'false') === 'true');
  const [highContrast, setHighContrast] = useState(() => readPreference('farmbid-high-contrast', 'false') === 'true');
  const [locationStatus, setLocationStatus] = useState('Checking browser permission…');
  const [locationBusy, setLocationBusy] = useState(false);
  const [readError, setReadError] = useState('');

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    try { localStorage.setItem('farmbid-font-scale', fontScale); } catch { /* Keep the current display preference for this session. */ }
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reducedMotion);
    document.documentElement.dataset.highContrast = String(highContrast);
    try {
      localStorage.setItem('farmbid-reduced-motion', String(reducedMotion));
      localStorage.setItem('farmbid-high-contrast', String(highContrast));
    } catch { /* Keep accessibility settings for this session. */ }
  }, [reducedMotion, highContrast]);

  useEffect(() => {
    let active = true;
    if (activeSection !== 'notifications' || !isAuthenticated) return undefined;
    setNotificationsLoading(true);
    setNotificationsError('');
    api.get('/notifications')
      .then((res) => { if (active) setNotifications(res.data.notifications || []); })
      .catch(() => { if (active) setNotificationsError('Could not load notifications. Please try again.'); })
      .finally(() => { if (active) setNotificationsLoading(false); });
    return () => { active = false; };
  }, [activeSection, isAuthenticated]);

  useEffect(() => {
    let active = true;
    if (!navigator.permissions?.query) {
      setLocationStatus('Permission status is not available in this browser.');
      return undefined;
    }
    navigator.permissions.query({ name: 'geolocation' })
      .then((permission) => {
        if (!active) return;
        const update = () => setLocationStatus(`Browser location permission: ${permission.state}.`);
        update();
        permission.addEventListener?.('change', update);
      })
      .catch(() => { if (active) setLocationStatus('Browser location permission status could not be read.'); });
    return () => { active = false; };
  }, []);

  const markAllRead = async () => {
    setReadError('');
    try {
      await api.put('/notifications/read-all');
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })));
    } catch {
      setReadError('Could not update notifications. Please try again.');
    }
  };

  const checkLocationAccess = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Location services are not available in this browser.');
      return;
    }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(
      () => { setLocationStatus('Location access is available. Your coordinates were not saved or shared.'); setLocationBusy(false); },
      (error) => {
        setLocationStatus(error.code === error.PERMISSION_DENIED ? 'Location permission is blocked. Change it in your browser site settings.' : 'Could not read location. You can still place the farm pin manually on the map.');
        setLocationBusy(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const selectSection = (id) => setSearchParams({ section: id });

  const cardClass = 'rounded-2xl border border-forest-900/10 bg-white p-5 sm:p-6 shadow-sm';
  const rowClass = 'flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-b border-slate-100 last:border-0';

  return (
    <div className="max-w-7xl mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <header className="mb-7">
        <p className="text-xs uppercase tracking-[0.16em] font-bold text-fresh">FarmBid</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-display font-extrabold text-forest-900">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">Manage your account, notifications, and app experience.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5 lg:gap-8 items-start">
        <nav aria-label="Settings sections" className={`${cardClass} p-2 sm:p-2 space-y-1`}>
          {sections.map(({ id, label, hint, icon: Icon }) => (
            <button key={id} type="button" onClick={() => selectSection(id)} aria-current={activeSection === id ? 'page' : undefined}
              className={`w-full min-w-0 flex items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${activeSection === id ? 'bg-forest-900 text-white' : 'text-forest-900 hover:bg-forest-50'}`}>
              <Icon className={`w-5 h-5 shrink-0 ${activeSection === id ? 'text-white' : 'text-fresh'}`} />
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{label}</span><span className={`block text-xs mt-0.5 ${activeSection === id ? 'text-forest-200' : 'text-slate-500'}`}>{hint}</span></span>
              <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
            </button>
          ))}
        </nav>

        <main className="min-w-0 space-y-5">
          {activeSection === 'account' && (
            <section className={`${cardClass} space-y-1`}>
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-11 h-11 rounded-xl bg-forest-50 text-fresh flex items-center justify-center"><UserRound className="w-5 h-5" /></div>
                <div><h2 className="font-display text-lg font-bold text-forest-900">Account & security</h2><p className="text-xs text-slate-500">Sign-in, account details, and recovery</p></div>
              </div>
              {isAuthenticated ? <>
                <div className={rowClass}><div><p className="text-sm font-semibold text-forest-900">Name</p><p className="text-xs text-slate-500 mt-1">{user?.name}</p></div><UserRound className="w-4 h-4 text-slate-400" /></div>
                <div className={rowClass}><div><p className="text-sm font-semibold text-forest-900">Sign-in email</p><p className="text-xs text-slate-500 mt-1">{user?.email}</p></div><Mail className="w-4 h-4 text-slate-400" /></div>
                <div className={rowClass}><div><p className="text-sm font-semibold text-forest-900">Account type</p><p className="text-xs text-slate-500 mt-1 capitalize">{user?.role || 'FarmBid member'}</p></div><ShieldCheck className="w-4 h-4 text-fresh" /></div>
                <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a href={`mailto:support@farmbid.in?subject=FarmBid%20account%20recovery&body=${encodeURIComponent(`Please help me recover access to my FarmBid account (${user?.email || ''}).`)}`} className="rounded-xl border border-forest-900/15 px-4 py-3 text-sm font-semibold text-forest-900 hover:bg-forest-50 text-center">Sign-in & recovery help</a>
                  <button type="button" onClick={logout} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"><LogOut className="w-4 h-4" />Sign out</button>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 pt-2">FarmBid does not currently provide self-service password changes. Contact support from the email on your account for recovery assistance.</p>
              </> : <div className="py-6 space-y-3"><p className="text-sm text-slate-600">Sign in to manage your FarmBid account and security settings.</p><Link to="/login" className="inline-flex rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-bold text-white">Sign in</Link></div>}
            </section>
          )}

          {activeSection === 'notifications' && (
            <section className={`${cardClass} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100"><div><h2 className="font-display text-lg font-bold text-forest-900">Notification centre</h2><p className="text-xs text-slate-500 mt-1">Bids, auctions, messages, and account activity</p></div>{notifications.some((item) => !item.is_read) && <button onClick={markAllRead} className="inline-flex items-center gap-2 rounded-lg border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-50"><CheckCheck className="w-4 h-4" />Mark all as read</button>}</div>
              {!isAuthenticated ? <p className="text-sm text-slate-600 py-4">Sign in to view your notifications.</p> : notificationsLoading ? <p className="text-sm text-slate-500 py-4">Loading notifications…</p> : notificationsError ? <p role="alert" className="text-sm text-red-600 py-4">{notificationsError}</p> : notifications.length === 0 ? <p className="text-sm text-slate-500 py-8 text-center">No notifications yet.</p> : <div className="divide-y divide-slate-100">{notifications.map((item) => <Link key={item.id} to={item.link || '/settings?section=notifications'} className={`block py-4 px-2 rounded-lg hover:bg-forest-50/60 ${!item.is_read ? 'bg-fresh-muted/20' : ''}`}><div className="flex items-start gap-3"><span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${item.is_read ? 'bg-slate-300' : 'bg-fresh'}`} /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-forest-900">{item.title}</span><span className="block text-sm text-slate-600 mt-1">{item.message}</span><time className="block text-xs text-slate-400 mt-2">{new Date(item.created_at).toLocaleString()}</time></span>{item.is_read && <Check className="w-4 h-4 text-slate-400" />}</div></Link>)}</div>}
              {readError && <p role="alert" className="text-xs text-red-600">{readError}</p>}
              <div className="pt-2"><p className="text-xs text-slate-500">Notifications appear here as FarmBid activity occurs. Delivery channel preferences are not available yet.</p></div>
            </section>
          )}

          {activeSection === 'appearance' && (
            <section className={`${cardClass} space-y-1`}>
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100"><div className="w-11 h-11 rounded-xl bg-forest-50 text-fresh flex items-center justify-center"><Eye className="w-5 h-5" /></div><div><h2 className="font-display text-lg font-bold text-forest-900">Appearance & accessibility</h2><p className="text-xs text-slate-500">Preferences are saved on this device.</p></div></div>
              <div className={rowClass}><div><p className="text-sm font-semibold text-forest-900">Language</p><p className="text-xs text-slate-500 mt-1">Choose English or Tamil</p></div><div className="inline-flex rounded-full border border-forest-900/15 p-1"><button onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === 'en' ? 'bg-forest-900 text-white' : 'text-slate-600'}`}>EN</button><button onClick={() => setLanguage('ta')} aria-pressed={language === 'ta'} className={`rounded-full px-3 py-1.5 text-xs font-bold ${language === 'ta' ? 'bg-forest-900 text-white' : 'text-slate-600'}`}>தமிழ்</button></div></div>
              <div className={rowClass}><div><p className="text-sm font-semibold text-forest-900">Text size</p><p className="text-xs text-slate-500 mt-1">Increase text size for easier reading</p></div><div className="flex gap-2">{[['100', 'Default'], ['112', 'Large'], ['125', 'Larger']].map(([value, label]) => <button key={value} onClick={() => setFontScale(value)} aria-pressed={fontScale === value} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${fontScale === value ? 'border-forest-900 bg-forest-900 text-white' : 'border-slate-200 text-slate-700'}`}>{label}</button>)}</div></div>
              <div className={rowClass}><div className="flex items-start gap-3"><VolumeX className="w-4 h-4 text-fresh mt-0.5" /><div><p className="text-sm font-semibold text-forest-900">Reduce motion</p><p className="text-xs text-slate-500 mt-1">Limit decorative animations and transitions</p></div></div><input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} aria-label="Reduce motion" className="h-4 w-4 accent-forest-900" /></div>
              <div className={rowClass}><div className="flex items-start gap-3"><Contrast className="w-4 h-4 text-fresh mt-0.5" /><div><p className="text-sm font-semibold text-forest-900">Higher contrast</p><p className="text-xs text-slate-500 mt-1">Strengthen contrast across the interface</p></div></div><input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} aria-label="Higher contrast" className="h-4 w-4 accent-forest-900" /></div>
            </section>
          )}

          {activeSection === 'privacy' && (
            <section className={`${cardClass} space-y-4`}>
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100"><div className="w-11 h-11 rounded-xl bg-forest-50 text-fresh flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div><div><h2 className="font-display text-lg font-bold text-forest-900">Privacy & permissions</h2><p className="text-xs text-slate-500">Understand what FarmBid can access</p></div></div>
              <div className="rounded-xl bg-forest-50/60 p-4"><div className="flex items-start gap-3"><MapPin className="w-5 h-5 text-fresh shrink-0 mt-0.5" /><div><h3 className="text-sm font-semibold text-forest-900">Location access</h3><p className="text-xs text-slate-600 mt-1 leading-relaxed">FarmBid only reads your device location when you choose “Use my location” on the farm map. Coordinates are used for the pickup pin on a published listing.</p><p className="text-xs font-semibold text-forest-800 mt-3" aria-live="polite">{locationStatus}</p>{isAuthenticated && <button disabled={locationBusy} onClick={checkLocationAccess} className="mt-3 rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs font-bold text-forest-900 disabled:opacity-60">{locationBusy ? 'Checking…' : 'Check location access'}</button>}</div></div></div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2"><div><h3 className="text-sm font-semibold text-forest-900">FarmBid information</h3><p className="text-xs text-slate-500 mt-1">Learn about the marketplace and how it works.</p></div><Link to="/about" className="rounded-lg border border-forest-900/15 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-50">About FarmBid</Link></div>
            </section>
          )}

          {activeSection === 'help' && (
            <section className={`${cardClass} space-y-4`}>
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100"><div className="w-11 h-11 rounded-xl bg-forest-50 text-fresh flex items-center justify-center"><CircleHelp className="w-5 h-5" /></div><div><h2 className="font-display text-lg font-bold text-forest-900">Help & feedback</h2><p className="text-xs text-slate-500">Get help with FarmBid or share feedback</p></div></div>
              <Link to="/messages" className="flex items-center gap-3 rounded-xl border border-forest-900/10 p-4 hover:border-fresh/40 hover:bg-forest-50/40"><div className="w-10 h-10 rounded-xl bg-forest-900 text-white flex items-center justify-center"><MessageSquare className="w-5 h-5" /></div><span className="flex-1"><span className="block text-sm font-bold text-forest-900">Chat with FarmBid Help</span><span className="block text-xs text-slate-500 mt-1">Ask about auctions, accounts, and listings.</span></span><ChevronRight className="w-4 h-4 text-slate-400" /></Link>
              <a href="mailto:support@farmbid.in?subject=FarmBid%20feedback" className="flex items-center gap-3 rounded-xl border border-forest-900/10 p-4 hover:border-fresh/40 hover:bg-forest-50/40"><div className="w-10 h-10 rounded-xl bg-coral/10 text-coral flex items-center justify-center"><Mail className="w-5 h-5" /></div><span className="flex-1"><span className="block text-sm font-bold text-forest-900">Send feedback by email</span><span className="block text-xs text-slate-500 mt-1">support@farmbid.in</span></span><ChevronRight className="w-4 h-4 text-slate-400" /></a>
              <Link to="/how-it-works" className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:text-fresh"><Globe2 className="w-4 h-4" />How FarmBid works</Link>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
