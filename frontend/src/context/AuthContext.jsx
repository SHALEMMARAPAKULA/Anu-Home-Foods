import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const safeParseUser = () => {
  try {
    const saved = localStorage.getItem('anu_foods_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem('anu_foods_user');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('anu_foods_token') || null);
  const [user, setUser] = useState(safeParseUser);
  const [loading, setLoading] = useState(true);

  // Authenticate session on refresh or initial mount via /api/auth/me
  useEffect(() => {
    const verifySession = async () => {
      try {
        const savedToken = localStorage.getItem('anu_foods_token');
        if (savedToken) {
          const res = await api.getCurrentUser(savedToken);
          if (res.success && res.user) {
            setUser(res.user);
            localStorage.setItem('anu_foods_user', JSON.stringify(res.user));
          } else if (res.unauthorized) {
            // Token expired, revoked, invalid, or account deactivated
            setUser(null);
            setToken(null);
            localStorage.removeItem('anu_foods_token');
            localStorage.removeItem('anu_foods_user');
          }
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = async (credentials) => {
    const res = await api.loginUser(credentials);
    if (res.success) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('anu_foods_user', JSON.stringify(res.user));
      localStorage.setItem('anu_foods_token', res.token);
    }
    return res;
  };

  const register = async (userData) => {
    const res = await api.registerUser(userData);
    if (res.success) {
      setUser(res.user);
      setToken(res.token);
      localStorage.setItem('anu_foods_user', JSON.stringify(res.user));
      localStorage.setItem('anu_foods_token', res.token);
    }
    return res;
  };

  const logout = async () => {
    const currentToken = token || localStorage.getItem('anu_foods_token');
    await api.logoutUser(currentToken);
    setUser(null);
    setToken(null);
    localStorage.removeItem('anu_foods_user');
    localStorage.removeItem('anu_foods_token');
  };

  const updateProfile = async (profileData) => {
    const currentToken = token || localStorage.getItem('anu_foods_token');
    const res = await api.updateProfile(profileData, currentToken);
    if (res.success && res.user) {
      setUser(res.user);
      localStorage.setItem('anu_foods_user', JSON.stringify(res.user));
    }
    return res;
  };

  const toggleAccountStatus = async (isActive) => {
    const currentToken = token || localStorage.getItem('anu_foods_token');
    const res = await api.toggleAccountStatus(isActive, currentToken);
    if (res.success && res.user) {
      if (!isActive) {
        setUser(null);
        setToken(null);
        localStorage.removeItem('anu_foods_user');
        localStorage.removeItem('anu_foods_token');
      } else {
        setUser(res.user);
        localStorage.setItem('anu_foods_user', JSON.stringify(res.user));
      }
    }
    return res;
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: Boolean(user && token),
      loading,
      login,
      register,
      logout,
      updateProfile,
      toggleAccountStatus
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
