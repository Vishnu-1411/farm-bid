import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('farmbid_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('farmbid_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('farmbid_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('farmbid_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.warn('Session expired or invalid:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password, expectedRole) => {
    const res = await api.post('/auth/login', { email, password, expectedRole });
    const { token: newToken, user: newUser } = res.data;
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('farmbid_token', newToken);
    localStorage.setItem('farmbid_user', JSON.stringify(newUser));
    return newUser;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { token: newToken, user: newUser } = res.data;
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('farmbid_token', newToken);
    localStorage.setItem('farmbid_user', JSON.stringify(newUser));
    return newUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('farmbid_token');
    localStorage.removeItem('farmbid_user');
  };

  const demoLogin = async (role) => {
    let email = 'buyer@farmbid.com';
    let password = 'buyer123';

    if (role === 'seller') {
      email = 'john@greenpastures.com';
      password = 'seller123';
    } else if (role === 'delivery_partner') {
      email = 'driver@farmbid.com';
      password = 'driver123';
    }

    return await login(email, password, role);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      localStorage.setItem('farmbid_user', JSON.stringify(res.data.user));
      return res.data.user;
    } catch (e) {
      console.error('Failed to refresh user:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isSeller: user?.role === 'seller' || user?.role === 'admin',
        isBuyer: user?.role === 'buyer' || user?.role === 'admin',
        isDeliveryPartner: user?.role === 'delivery_partner',
        isAdmin: user?.role === 'admin',
        loading,
        login,
        register,
        logout,
        demoLogin,
        refreshUser,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
