import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, User, MessageSquare, Check, ShieldCheck, ArrowLeft, Bot, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function getHelpReply(message) {
  const question = message.toLowerCase();
  if (/bid|auction|offer|price/.test(question)) {
    return 'Open an auction listing to see its current bid, minimum increment, and closing time. Choose Bid Now to enter a valid bid. FarmBid extends an auction when a bid arrives near closing, so everyone has a fair chance.';
  }
  if (/sell|seller|farmer|list|product|produce/.test(question)) {
    return 'Choose Register, select “I am a Farmer / Producer”, and create a seller account. Once signed in, open your Seller Dashboard to create a listing with its photos, details, location, and starting price.';
  }
  if (/livestock|cattle|cow|buffalo|goat|sheep|chicken|poultry|breed/.test(question)) {
    return 'Browse Live Auctions and use the category filters for native cattle, goats, sheep, or poultry. Listings show their location, seller, health details, current bid, and auction timer.';
  }
  if (/rice|mango|carrot|coconut|turmeric|crop|fruit|vegetable|produce/.test(question)) {
    return 'Open Live Auctions and filter to Farm Produce & Crops or Orchard Fruits. You can review each listing’s variety, quantity, harvest details, location, and current bid.';
  }
  if (/account|register|sign up|password|login|log in/.test(question)) {
    return 'Use Register to create a buyer or seller account, or Log In if you already have one. Buyers can track bids and saved listings in the Buyer Dashboard.';
  }
  if (/message|contact|farmer|seller/.test(question)) {
    return 'Open a listing and use its contact or message option to start a direct conversation with the farmer. Your conversation will appear here.';
  }
  if (/help|support|problem|issue|human|person/.test(question)) {
    return 'For account or marketplace support, email support@farmbid.in or call the Tamil Nadu support number shown in the page footer. For a listing-specific question, message its farmer from the auction page.';
  }
  return 'I can help with finding Tamil Nadu listings, bidding, buyer and seller accounts, or contacting a farmer. Tell me which one you need, or email support@farmbid.in for more help.';
}

export default function Messages() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const partnerIdFromUrl = searchParams.get('user');

  const [conversations, setConversations] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [botMessages, setBotMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`farmbid-help-${user?.id || 'guest'}`) || '[]');
    } catch {
      return [];
    }
  });

  const helpBot = {
    id: 'farmbid-help',
    name: 'FarmBid Help',
    farm_name: 'Marketplace assistant',
    location: 'Tamil Nadu, India',
    is_verified: true,
    avatar: '',
  };
  const isHelpBot = activePartner?.id === helpBot.id;

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(`farmbid-help-${user?.id || 'guest'}`, JSON.stringify(botMessages));
    } catch { /* Help chat remains available when storage is disabled. */ }
  }, [botMessages, user?.id]);

  useEffect(() => {
    if (partnerIdFromUrl) {
      loadThread(partnerIdFromUrl);
    } else if (conversations.length > 0 && !activePartner) {
      loadThread(conversations[0].partner_id);
    }
  }, [partnerIdFromUrl, conversations]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadThread = async (partnerId) => {
    try {
      const res = await api.get(`/messages/${partnerId}`);
      setActivePartner(res.data.partner);
      setMessages(res.data.messages || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activePartner) return;

    if (isHelpBot) {
      const content = newMessage.trim();
      const sentAt = new Date().toISOString();
      setBotMessages((prev) => [...prev, { id: `user-${Date.now()}`, sender_id: user?.id, content, created_at: sentAt }]);
      setNewMessage('');
      setSending(true);
      window.setTimeout(() => {
        const reply = getHelpReply(content);
        setBotMessages((prev) => [...prev, { id: `bot-${Date.now()}`, sender_id: null, content: reply, created_at: new Date().toISOString() }]);
        setSending(false);
      }, 350);
      return;
    }

    try {
      setSending(true);
      const res = await api.post('/messages', {
        receiver_id: activePartner.id,
        content: newMessage.trim()
      });

      setMessages(prev => [...prev, res.data.data]);
      setNewMessage('');
      fetchConversations();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const openHelpBot = () => {
    setActivePartner(helpBot);
    setMessages(botMessages.length ? botMessages : [{
      id: 'welcome', sender_id: null,
      content: 'Hi! I can help you find Tamil Nadu listings, understand bidding, or get started as a buyer or seller. What would you like to know?',
      created_at: new Date().toISOString(),
    }]);
  };

  useEffect(() => {
    if (!loading && conversations.length === 0 && !partnerIdFromUrl && !activePartner) {
      openHelpBot();
    }
  }, [loading, conversations.length, partnerIdFromUrl, activePartner]);

  useEffect(() => {
    if (isHelpBot) setMessages(botMessages.length ? botMessages : [{
      id: 'welcome', sender_id: null,
      content: 'Hi! I can help you find Tamil Nadu listings, understand bidding, or get started as a buyer or seller. What would you like to know?',
      created_at: new Date().toISOString(),
    }]);
  }, [botMessages, isHelpBot]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl border border-forest-900/10 shadow-premium overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
        {/* Left: Conversations List (4 cols) */}
        <div className="md:col-span-4 border-r border-gray-100 flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-forest-50/50">
            <h3 className="font-display font-bold text-sm text-forest-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-forest-800" />
              Direct Inquiries & Messages
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            <button
              onClick={openHelpBot}
              className={`w-full text-left p-4 hover:bg-forest-50/50 transition-colors flex items-start gap-3 border-b border-gray-50 ${isHelpBot ? 'bg-forest-50 border-r-4 border-fresh' : ''}`}
            >
              <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center shrink-0"><Bot className="w-5 h-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between"><h4 className="font-bold text-xs text-forest-900">FarmBid Help</h4><Sparkles className="w-3.5 h-3.5 text-amber-500" /></div>
                <p className="text-[11px] font-semibold text-fresh-dark">Marketplace assistant</p>
                <p className="text-xs text-slate-500 truncate mt-0.5">Ask about listings, bidding, or your account</p>
              </div>
            </button>
            {conversations.length > 0 && (
              conversations.map((c) => (
                <button
                  key={c.partner_id}
                  onClick={() => loadThread(c.partner_id)}
                  className={`w-full text-left p-4 hover:bg-forest-50/50 transition-colors flex items-start gap-3 ${
                    activePartner?.id === c.partner_id ? 'bg-forest-50 border-r-4 border-fresh' : ''
                  }`}
                >
                  <img
                    src={c.partner_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${c.partner_name}`}
                    alt={c.partner_name}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-forest-900 truncate">{c.partner_name}</h4>
                      <span className="text-[10px] text-gray-400">
                        {new Date(c.last_message_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    {c.partner_farm && (
                      <p className="text-[11px] font-semibold text-fresh-dark truncate">{c.partner_farm}</p>
                    )}
                    <p className="text-xs text-slate-500 truncate mt-0.5">{c.last_message}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Message Thread (8 cols) */}
        <div className="md:col-span-8 flex flex-col justify-between">
          {activePartner ? (
            <>
              {/* Thread Header */}
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  {isHelpBot ? <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center"><Bot className="w-5 h-5" /></div> : <img src={activePartner.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${activePartner.name}`} alt={activePartner.name} className="w-10 h-10 rounded-full object-cover" />}
                  <div>
                    <h3 className="font-bold text-sm text-forest-900 flex items-center gap-1.5">
                      {activePartner.name}
                      {activePartner.is_verified && <ShieldCheck className="w-3.5 h-3.5 text-fresh" />}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activePartner.farm_name ? `${activePartner.farm_name} • ` : ''}
                      {activePartner.location || 'Tamil Nadu, India'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-[#FCFAF7]/50">
                {messages.map((m) => {
                  const isMe = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-forest-900 text-white rounded-br-none shadow-sm'
                            : 'bg-white text-slate-800 rounded-bl-none border border-gray-100 shadow-sm'
                        }`}
                      >
                        {m.content}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 px-1">
                        {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder={isHelpBot ? 'Ask FarmBid Help...' : `Write a message to ${activePartner.name}...`}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 p-2.5 bg-forest-50/70 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="px-4 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
              Select a conversation to view message history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
