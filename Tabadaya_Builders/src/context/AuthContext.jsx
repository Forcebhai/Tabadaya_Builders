// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tabadaya_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('tabadaya_token') || null);
  const [loading, setLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    const checkSession = async () => {
      if (token) {
        try {
          const freshUser = await api.getMe(token);
          if (freshUser.isBlocked) {
            logout();
            alert('Your account has been blocked by the administrator.');
          } else {
            setUser(freshUser);
            localStorage.setItem('tabadaya_user', JSON.stringify(freshUser));
          }
        } catch (err) {
          console.warn('Session verification failed:', err.message);
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    checkSession();
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    if (data.user.isBlocked) {
      throw new Error('Your account is blocked by the administrator.');
    }
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('tabadaya_user', JSON.stringify(data.user));
    localStorage.setItem('tabadaya_token', data.token);
    return data.user;
  };

  const register = async (userData) => {
    const data = await api.register(userData);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('tabadaya_user', JSON.stringify(data.user));
    localStorage.setItem('tabadaya_token', data.token);
    return data.user;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('tabadaya_user');
    localStorage.removeItem('tabadaya_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isManager: user?.role === 'manager',
        login,
        register,
        logout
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
