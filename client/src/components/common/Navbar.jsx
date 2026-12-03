import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Heart,
  Bell,
  User,
  LogOut,
  LayoutDashboard,
  PlusCircle,
  Menu,
  X,
  Gavel,
  CheckCircle,
  Clock,
  Sparkles,
  ShoppingBag,
  Truck,
  Settings as SettingsIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { useSocket } from '../../context/SocketContext';

export default function Navbar() {
  const { user, isAuthenticated, isSeller, isAdmin, isDeliveryPartner, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { socket } = useSocket();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const dashboardPath = isAdmin ? '/admin' : isSeller ? '/dashboard/seller' : isDeliveryPartner ? '/dashboard/delivery' : '/dashboard/buyer';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch notifications and wishlist count if user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      fetchWishlistCount();
    } else {
      setNotifications([]);
      setUnreadNotifsCount(0);
      setWishlistCount(0);
    }
  }, [isAuthenticated, location.pathname]);

  useEffect(() => {
    if (!socket || !isAuthenticated) return undefined;
    const handleNotification = (notification) => {
      setNotifications((current) => [notification, ...current.filter((item) => item.id !== notification.id)].slice(0, 30));
      if (!notification.is_read) setUnreadNotifsCount((count) => count + 1);
    };
    socket.on('user_notification', handleNotification);
    return () => socket.off('user_notification', handleNotification);
  }, [socket, isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadNotifsCount(res.data.unreadCount || 0);
    } catch (e) {
      // ignore
    }
  };

  const fetchWishlistCount = async () => {
    try {
      const res = await api.get('/wishlist');
      setWishlistCount(res.data.wishlist?.length || 0);
    } catch (e) {
      // ignore
    }
  };

  const markAllNotifsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setUnreadNotifsCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      // ignore
    }
  };

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/auctions?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Live Auctions', path: '/auctions?status=live', highlight: true },
    { name: 'Livestock', path: '/auctions?type=livestock' },
    { name: 'Fresh Produce', path: '/auctions?type=produce' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'About Us', path: '/about' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-premium border-b border-forest-900/10 py-2.5'
          : 'bg-white/80 backdrop-blur-sm border-b border-forest-900/5 py-3.5'
      }`}
    >
      <div className="w-full min-w-0 max-w-screen-2xl mx-auto px-4 sm:px-6 2xl:px-8">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 xl:gap-3 2xl:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/farmbid-logo.png"
              alt="FarmBid Logo"
              className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-xl font-display font-extrabold tracking-tight text-forest-900">
                Farm<span className="text-[#C66B36]">Bid</span>
                <span className="ml-1 text-[10px] font-bold text-fresh bg-fresh-muted/50 px-1.5 py-0.5 rounded">TN</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-forest-600 font-semibold -mt-1 hidden 2xl:block">
                Direct from Tamil Nadu Farms
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden 2xl:flex min-w-0 shrink items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = location.pathname + location.search === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`whitespace-nowrap px-2 py-1.5 rounded-full text-xs font-medium transition-all ${
                    link.highlight
                      ? 'bg-coral/10 text-coral font-semibold hover:bg-coral/15 flex items-center gap-1.5'
                      : isActive
                      ? 'bg-forest-900 text-white'
                      : 'text-slate-700 hover:text-forest-900 hover:bg-forest-50'
                  }`}
                >
                  {link.highlight && <span className="w-2 h-2 rounded-full bg-coral animate-ping" />}
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Search bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="order-last hidden basis-full 2xl:flex items-center relative w-full max-w-md mx-auto"
          >
            <input
              type="text"
              placeholder="Search Kangayam, Mecheri, Salem Mangoes, Rice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-w-0 pl-9 pr-4 py-1.5 text-ellipsis text-xs bg-forest-50/70 border border-forest-900/15 rounded-full focus:outline-none focus:ring-2 focus:ring-fresh focus:bg-white transition-all text-slate-900 placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-forest-600 absolute left-3 pointer-events-none" />
          </form>

          {/* Right Action Icons & Auth */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 2xl:gap-3">
            <div className="flex items-center rounded-full border border-forest-900/15 bg-white p-0.5 text-[10px] font-bold" aria-label="Choose language">
              <button type="button" onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={`rounded-full px-2 py-1 ${language === 'en' ? 'bg-forest-900 text-white' : 'text-slate-600'}`}>EN</button>
              <button type="button" onClick={() => setLanguage('ta')} aria-pressed={language === 'ta'} className={`rounded-full px-2 py-1 ${language === 'ta' ? 'bg-forest-900 text-white' : 'text-slate-600'}`}>தமிழ்</button>
            </div>
            {isAuthenticated ? (
              <>
                {/* Wishlist Link */}
                <Link
                  to="/dashboard/buyer?tab=wishlist"
                  title="View Saved Wishlist"
                  className="relative hidden sm:inline-flex p-2 text-slate-600 hover:text-coral hover:bg-coral/10 rounded-full transition-all"
                >
                  <Heart className="w-5 h-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-coral text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                {/* Notifications Dropdown */}
                <div className="relative hidden sm:block" ref={notifRef}>
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    title="Notifications"
                    className="relative p-2 text-slate-600 hover:text-forest-900 hover:bg-forest-50 rounded-full transition-all"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifsCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-fresh text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                        {unreadNotifsCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Content */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-modal border border-forest-900/10 py-3 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-forest-800" />
                          <span className="font-semibold text-sm text-forest-900">Notifications</span>
                          {unreadNotifsCount > 0 && (
                            <span className="bg-fresh/20 text-fresh text-xs px-2 py-0.5 rounded-full font-bold">
                              {unreadNotifsCount} new
                            </span>
                          )}
                        </div>
                        {unreadNotifsCount > 0 && (
                          <button
                            onClick={markAllNotifsRead}
                            className="text-xs text-fresh font-medium hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-xs text-gray-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 6).map((notif) => (
                            <Link
                              key={notif.id}
                              to={notif.link || '#'}
                              onClick={() => setNotifDropdownOpen(false)}
                              className={`block px-4 py-3 hover:bg-forest-50/50 transition-colors ${
                                !notif.is_read ? 'bg-forest-50/30' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-xs text-forest-900">
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-gray-400 shrink-0">
                                  {new Date(notif.created_at).toLocaleDateString([], {
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                                {notif.message}
                              </p>
                            </Link>
                          ))
                        )}
                      </div>

                      <div className="px-4 pt-2 border-t border-gray-100 text-center">
                        <Link
                          to={dashboardPath}
                          onClick={() => setNotifDropdownOpen(false)}
                          className="text-xs text-forest-800 font-semibold hover:text-fresh"
                        >
                          View all in Dashboard &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Quick Pill */}
                {isSeller ? (
                  <Link
                    to="/dashboard/seller"
                    className="hidden sm:inline-flex max-w-32 truncate items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-forest-900 text-white hover:bg-forest-800 shadow-sm transition-all"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Seller Hub
                  </Link>
                ) : isDeliveryPartner ? (
                  <Link to="/dashboard/delivery" className="hidden sm:inline-flex max-w-36 truncate items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-coral text-white hover:bg-coral-hover shadow-sm transition-all">
                    <LayoutDashboard className="w-3.5 h-3.5" /> Driver Hub
                  </Link>
                ) : isAdmin ? (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-flex max-w-32 truncate items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-forest-900 text-white hover:bg-forest-800 shadow-sm transition-all"
                  >
                    <Gavel className="w-3.5 h-3.5 text-coral" />
                    Admin Panel
                  </Link>
                ) : (
                  <Link
                    to="/dashboard/buyer"
                    className="hidden sm:inline-flex max-w-32 truncate items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-forest-900 text-white hover:bg-forest-800 shadow-sm transition-all"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    My Bids
                  </Link>
                )}

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1 rounded-full border border-forest-900/15 hover:border-fresh transition-all"
                  >
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-white"
                    />
                  </button>

                  {userDropdownOpen && (
                    <div className="fixed right-3 top-[4.5rem] w-[min(18rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain sm:absolute sm:right-0 sm:top-auto sm:mt-2 sm:max-h-[calc(100dvh-2rem)] bg-white rounded-2xl shadow-modal border border-forest-900/10 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-bold text-forest-900 whitespace-normal break-words">{user.name}</p>
                        <p className="text-xs text-gray-500 whitespace-normal break-all">{user.email}</p>
                        <span className="inline-block max-w-full mt-1 text-[10px] uppercase font-bold tracking-wider whitespace-normal break-words px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">
                          {user.role} {user.is_verified && '• Verified'}
                        </span>
                      </div>

                      <div className="py-1">
                        {isSeller ? (
                          <>
                            <Link
                              to="/dashboard/seller"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                            >
                              <LayoutDashboard className="w-4 h-4 text-forest-700" />
                              Seller Dashboard
                            </Link>
                            <Link
                              to="/dashboard/seller?tab=create"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                            >
                              <PlusCircle className="w-4 h-4 text-fresh" />
                              Create New Auction
                            </Link>
                          </>
                        ) : isDeliveryPartner ? (
                          <Link to="/dashboard/delivery" onClick={() => setUserDropdownOpen(false)} className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0">
                            <LayoutDashboard className="w-4 h-4 text-coral" /> Delivery Partner Dashboard
                          </Link>
                        ) : isAdmin ? (
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                          >
                            <Gavel className="w-4 h-4 text-coral" />
                            Admin Console
                          </Link>
                        ) : (
                          <>
                            <Link
                              to="/dashboard/buyer"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                            >
                              <LayoutDashboard className="w-4 h-4 text-forest-700" />
                              Buyer Dashboard
                            </Link>
                            <Link
                              to="/dashboard/buyer?tab=orders"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                            >
                              <ShoppingBag className="w-4 h-4 text-forest-700" />
                              Won Auctions & Orders
                            </Link>
                          </>
                        )}

                        <Link
                          to="/messages"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                        >
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          Direct Messages
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex min-w-0 items-start gap-2.5 whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-slate-700 hover:bg-forest-50 hover:text-forest-900 [&_svg]:shrink-0"
                        >
                          <SettingsIcon className="w-4 h-4 text-forest-700" />
                          Settings
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-gray-100">
                        <button
                          onClick={() => {
                            logout();
                            setUserDropdownOpen(false);
                            navigate('/');
                          }}
                          className="flex min-w-0 items-start gap-2.5 w-full text-left whitespace-normal break-words leading-snug px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors [&_svg]:shrink-0"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-forest-900 hover:text-fresh transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register?role=seller"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-fresh text-white hover:bg-fresh-dark shadow-sm transition-all"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Become a Seller
                </Link>
                <Link
                  to="/register?role=buyer"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-forest-900 text-white hover:bg-forest-800 shadow-sm transition-all"
                >
                  Register
                </Link>
                <Link to="/register?role=delivery_partner" className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-coral/40 text-coral hover:bg-coral/5">
                  <Truck className="w-3.5 h-3.5" /> Drive with FarmBid
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="2xl:hidden p-2 text-slate-700 hover:text-forest-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {mobileMenuOpen && (
          <div className="2xl:hidden w-full min-w-0 mt-3 pt-3 border-t border-gray-100 pb-4 space-y-2 animate-in fade-in slide-in-from-top duration-200">
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative pb-2">
              <input
                type="text"
                placeholder="Search auctions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-forest-50 border border-forest-900/15 rounded-xl"
              />
              <Search className="w-4 h-4 text-forest-600 absolute left-3 top-3" />
            </form>

            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-800 hover:bg-forest-50 hover:text-forest-900"
              >
                {link.name}
              </Link>
            ))}

            {isAuthenticated && (
              <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-forest-900 hover:bg-forest-50">
                <SettingsIcon className="w-4 h-4 text-fresh" />Settings
              </Link>
            )}

            {!isAuthenticated && (
              <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
                <Link
                  to="/register?role=buyer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-xs font-bold text-forest-900 bg-forest-100 rounded-xl"
                >
                  Create a Buyer Account
                </Link>
                <Link
                  to="/register?role=seller"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-xs font-bold text-white bg-fresh rounded-xl"
                >
                  Become a Seller
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center text-xs font-bold text-forest-900 bg-forest-100 rounded-xl"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
