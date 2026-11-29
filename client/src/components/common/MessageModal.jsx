import React, { useState } from 'react';
import { X, Send, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function MessageModal({ seller, listing, isOpen, onClose }) {
  const { isAuthenticated } = useAuth();
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  if (!isOpen || !seller) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please log in to message this seller.');
      return;
    }
    if (!content.trim()) return;

    try {
      setSending(true);
      setError(null);
      await api.post('/messages', {
        receiver_id: seller.id || seller.seller_id,
        listing_id: listing ? listing.id : null,
        content: content.trim()
      });
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setContent('');
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-modal overflow-hidden border border-forest-900/10">
        <div className="bg-forest-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={seller.avatar || seller.seller_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
              alt={seller.name || seller.seller_name}
              className="w-9 h-9 rounded-full object-cover border border-white/20"
            />
            <div>
              <h3 className="font-display font-bold text-sm">
                Message {seller.farm_name || seller.name || seller.seller_name}
              </h3>
              <p className="text-[11px] text-forest-200">Direct Producer Inquiry</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="py-6 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-fresh mx-auto animate-bounce" />
              <h4 className="font-display font-bold text-base text-forest-900">Message Delivered!</h4>
              <p className="text-xs text-slate-500">The farmer will be notified and reply directly to your inbox.</p>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              {listing && (
                <div className="p-2.5 bg-forest-50/70 rounded-xl text-xs text-slate-700">
                  <span className="font-semibold text-forest-900 block">Regarding Listing:</span>
                  <span className="truncate block">{listing.title}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Your Message or Logistics Inquiry
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Ask about vaccination records, livestock transportation staging, bulk crates, or farm pickup..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-3 text-xs text-slate-800 bg-white border border-forest-900/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-fresh resize-none"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-gray-100 hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-forest-900 hover:bg-forest-800 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {sending ? 'Sending...' : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
