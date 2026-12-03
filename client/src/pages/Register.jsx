import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Gavel, ShieldCheck, Lock, Mail, User, MapPin, Building, ArrowRight, AlertCircle, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const initialRole = ['seller', 'delivery_partner'].includes(requestedRole) ? requestedRole : 'buyer';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [farmName, setFarmName] = useState('');
  const [bio, setBio] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleRegistration, setVehicleRegistration] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const newUser = await register({
        name,
        email,
        password,
        role,
        phone,
        location,
        farm_name: role === 'seller' ? farmName : null,
        vehicle_type: role === 'delivery_partner' ? vehicleType : null,
        vehicle_registration: role === 'delivery_partner' ? vehicleRegistration : null,
        bio
      });

      if (newUser.role === 'seller') {
        navigate('/dashboard/seller');
      } else if (newUser.role === 'delivery_partner') {
        navigate('/dashboard/delivery');
      } else {
        navigate('/dashboard/buyer');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-forest-900/10 shadow-modal overflow-hidden">
        {/* Top Header */}
        <div className="bg-forest-950 text-white p-6 sm:p-8 text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <img src="/farmbid-logo.png" alt="FarmBid" className="h-10 w-auto bg-white/90 p-1 rounded-xl" />
            <span className="text-xl font-display font-extrabold text-white">
              Farm<span className="text-coral">Bid</span>
            </span>
          </Link>
          <h2 className="text-2xl font-display font-extrabold text-white">Create an Account</h2>
          <p className="text-xs text-forest-200">
            Join the agricultural marketplace with direct producer connections.
          </p>
        </div>

        {/* Role Toggle Switch */}
        <div className="grid grid-cols-3 gap-1 p-1.5 bg-gray-100 border-b border-gray-200 text-[10px] sm:text-xs font-bold">
          <button
            type="button"
            onClick={() => setRole('buyer')}
            className={`min-w-0 px-1.5 py-2.5 leading-snug break-words rounded-xl transition-all ${
              role === 'buyer'
                ? 'bg-white text-forest-900 shadow-sm'
                : 'text-slate-500 hover:text-forest-900'
            }`}
          >
            I want to Buy Produce & Livestock
          </button>
          <button
            type="button"
            onClick={() => setRole('seller')}
            className={`min-w-0 px-1.5 py-2.5 leading-snug break-words rounded-xl transition-all ${
              role === 'seller'
                ? 'bg-fresh text-white shadow-sm'
                : 'text-slate-500 hover:text-forest-900'
            }`}
          >
            I am a Farmer / Producer (Seller)
          </button>
          <button
            type="button"
            onClick={() => setRole('delivery_partner')}
            className={`min-w-0 px-1.5 py-2.5 leading-snug break-words rounded-xl transition-all ${
              role === 'delivery_partner' ? 'bg-coral text-white shadow-sm' : 'text-slate-500 hover:text-forest-900'
            }`}
          >
            Delivery Partner / Driver
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-forest-900 block mb-1">
                Full Name / Legal Contact
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Eleanor Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
                <User className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
              </div>
            </div>

            {role === 'seller' && (
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Farm or Ranch Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kongu Heritage Farms"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                  />
                  <Building className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
                </div>
              </div>
            )}

            {role === 'delivery_partner' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-forest-900 block mb-1">Vehicle type</label>
                  <select required value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="w-full px-3 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900">
                    <option value="">Select vehicle</option>
                    <option>Two-wheeler</option><option>Auto</option><option>Mini truck</option><option>Truck</option><option>Livestock carrier</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-forest-900 block mb-1">Vehicle registration number</label>
                  <div className="relative"><input required type="text" maxLength={40} placeholder="Vehicle number" value={vehicleRegistration} onChange={(e) => setVehicleRegistration(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900" /><Truck className="w-4 h-4 text-forest-700 absolute left-3 top-3" /></div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                  />
                  <Mail className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                  />
                  <Lock className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Location (State / County)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Erode, Tamil Nadu"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                  />
                  <MapPin className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required={role === 'delivery_partner'}
                  className="w-full px-4 py-2.5 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh"
                />
              </div>
            </div>

            {role === 'seller' && (
              <div>
                <label className="text-xs font-bold text-forest-900 block mb-1">
                  Brief Farm Bio / Breeds & Crops Specialization
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Raising Kangayam cattle and native poultry with regular veterinary care."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-3 bg-forest-50/50 border border-forest-900/15 rounded-xl text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh resize-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 ${
                role === 'seller' ? 'bg-fresh hover:bg-fresh-dark' : 'bg-forest-900 hover:bg-forest-800'
              }`}
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Complete {role === 'seller' ? 'Producer' : role === 'delivery_partner' ? 'Delivery Partner' : 'Buyer'} Registration</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2">
            Already have an account?{' '}
            <Link
              to={`/login?role=${role}`}
              className="font-bold text-forest-900 hover:text-fresh underline"
            >
              Sign in here &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
