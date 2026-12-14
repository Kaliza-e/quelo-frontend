import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, setAuthToken } from '../services/api';

const AuthContext = createContext();

export const normalizeQueloRole = (rawRole) => {
  const r = (rawRole || 'USER').toUpperCase();
  if (r === 'PLATFORM_ADMIN' || r === 'ADMIN') return 'PLATFORM_ADMIN';
  if (r === 'INSTITUTION_ADMIN') return 'INSTITUTION_ADMIN';
  if (r === 'OPERATOR' || r === 'DRIVER') return 'OPERATOR';
  return 'USER';
};

export const getDefaultRouteForRole = (rawRole) => {
  const role = normalizeQueloRole(rawRole);
  if (role === 'PLATFORM_ADMIN') return '/platform';
  if (role === 'INSTITUTION_ADMIN' || role === 'OPERATOR') return '/institution';
  return '/home';
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);

  const extractName = (data) => {
    if (!data) return null;
    return (
      data.firstName ||
      data.first_name ||
      data.username ||
      data.name?.split(' ')[0] ||
      data.email?.split('@')[0] ||
      null
    );
  };

  useEffect(() => {
    let active = true;
    const hydrateSession = () => {
      try {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (savedToken) {
          setToken(savedToken);
          setAuthToken(savedToken);
        }

        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
        }
      } catch (e) {
        console.error('Failed to restore saved session:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        if (active) setInitializing(false);
      }
    };

    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback((jwt, userData) => {
    localStorage.setItem('token', jwt);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
    setAuthToken(jwt);
  }, []);

  const register = async (data) => {
    setLoading(true);
    try {
      return await authAPI.register(data);
    } finally {
      setLoading(false);
    }
  };

  const login = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.login(data);
      const jwt = res.data?.token;
      let userData = res.data?.user || res.data;

      if (!jwt) {
        throw new Error('Authentication succeeded without a valid session token.');
      }

      if (!extractName(userData)) {
        try {
          setAuthToken(jwt);
          const meRes = await authAPI.me();
          if (meRes.data) {
            userData = { ...userData, ...meRes.data };
          }
        } catch {
          // Proceed with login response fields if /auth/me is unavailable
        }
      }

      persistSession(jwt, userData);
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const setSession = useCallback(
    (jwt, role, userData) => {
      const mergedUser = { ...(userData || {}), ...(role ? { role } : {}) };
      persistSession(jwt, mergedUser);
      return mergedUser;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
  }, []);

  const normalizedRole = normalizeQueloRole(user?.role);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        initializing,
        isAuthenticated: !!token,
        role: normalizedRole,
        isPlatformAdmin: normalizedRole === 'PLATFORM_ADMIN',
        isInstitutionAdmin: normalizedRole === 'INSTITUTION_ADMIN' || normalizedRole === 'PLATFORM_ADMIN',
        isOperator:
          normalizedRole === 'OPERATOR' ||
          normalizedRole === 'INSTITUTION_ADMIN' ||
          normalizedRole === 'PLATFORM_ADMIN',
        displayName: extractName(user) || 'there',
        register,
        login,
        setSession,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
