import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@bloodbridge.org', password: 'password123', label: 'Admin (Dr. Ananya Sharma)', role: 'admin' },
  hospital: { email: 'hospital@bloodbridge.org', password: 'password123', label: 'Hospital (Wockhardt Mira Road)', role: 'hospital' },
  donor: { email: 'donor@bloodbridge.org', password: 'password123', label: 'Donor (Priya Deshmukh, O-)', role: 'donor' },
  patient: { email: 'patient@bloodbridge.org', password: 'password123', label: 'Patient (Rohan Mehta)', role: 'patient' }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('bloodbridge_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('bloodbridge_token');
      if (savedToken) {
        try {
          const res = await api.auth.getMe();
          setUser(res.user);
        } catch (err) {
          console.warn('Session expired or invalid, logging out:', err.message);
          localStorage.removeItem('bloodbridge_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    localStorage.setItem('bloodbridge_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    localStorage.setItem('bloodbridge_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const demoLogin = async (roleKey) => {
    const creds = DEMO_ACCOUNTS[roleKey];
    if (!creds) throw new Error('Invalid demo role');
    return login(creds.email, creds.password);
  };

  const logout = () => {
    localStorage.removeItem('bloodbridge_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedFields) => {
    setUser(prev => ({ ...prev, ...updatedFields }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        demoLogin,
        logout,
        updateUser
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
