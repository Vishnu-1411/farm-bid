import React, { useState } from 'react';
import { Star } from 'lucide-react';
import api from '../../services/api';

export default function TrustReviewForm({ orderId, targetName, onSubmitted }) {
  const [trust, setTrust] = useState(5);
  const [honesty, setHonesty] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api.post(`/reviews/orders/${orderId}`, { trust_rating: trust, honesty_rating: honesty, comment });
      onSubmitted?.();
    } catch (err) { setError(err.response?.data?.error || 'Could not submit review.'); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="mt-3 rounded-xl border border-forest-900/10 bg-white p-4 space-y-3">
    <div><strong className="text-xs text-forest-900">Rate {targetName}</strong><p className="text-[11px] text-slate-500">Your review affects their public trust and honesty scores.</p></div>
    {[['Trust', trust, setTrust], ['Honesty', honesty, setHonesty]].map(([label,value,setter]) => <label key={label} className="flex items-center justify-between text-xs"><span className="font-semibold">{label}</span><span className="flex gap-1">{[1,2,3,4,5].map((n)=><button type="button" key={n} aria-label={`${label} ${n} stars`} onClick={()=>setter(n)} className={n<=value?'text-amber-500':'text-slate-300'}><Star size={17} fill={n<=value?'currentColor':'none'} /></button>)}</span></label>)}
    <textarea value={comment} onChange={e=>setComment(e.target.value)} maxLength={500} placeholder="Optional note about your transaction" className="w-full rounded-lg border p-2 text-xs" />
    {error && <p className="text-xs text-red-600">{error}</p>}
    <button disabled={busy} className="rounded-lg bg-forest-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy?'Submitting…':'Submit review'}</button>
  </form>;
}
