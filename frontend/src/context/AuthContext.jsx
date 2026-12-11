import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDashboardReveal, setShowDashboardReveal] = useState(false);

  const bootstrapSession = useCallback(async () => {
    try {
      const data = await authService.refresh();
      setUser(data.user);
    } catch {
      setAccessToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrapSession();
  }, [bootstrapSession]);

  const login = async (credentials, options = { playReveal: true }) => {
    const data = await authService.login(credentials);
    if (options?.playReveal !== false) {
      try {
        sessionStorage.setItem('findit_login_reveal', String(Date.now()));
      } catch {
        // Ignore storage restrictions
      }
      setShowDashboardReveal(true);
    }
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      sessionStorage.removeItem('findit_login_reveal');
    } catch {
      // Ignore storage restrictions
    }
    setShowDashboardReveal(false);
    await authService.logout();
    setUser(null);
  };

  const refreshProfile = async () => {
    const current = await authService.getMe();
    setUser(current);
    return current;
  };

  const dismissDashboardReveal = useCallback(() => {
    try {
      sessionStorage.removeItem('findit_login_reveal');
    } catch {
      // Ignore storage restrictions
    }
    setShowDashboardReveal(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        showDashboardReveal,
        dismissDashboardReveal,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
