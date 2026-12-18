import { createContext, useContext, useEffect, useState } from 'react';
import {
  getStoredToken,
  loginAdmin,
  setStoredToken,
  verifyAdminSession,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const verifiedAdmin = await verifyAdminSession();
        if (active) {
          setAdmin(verifiedAdmin);
        }
      } catch (err) {
        if (err?.isNetworkError) {
          // Retry once in case Render free tier is waking up from idle spin-down
          try {
            const retriedAdmin = await verifyAdminSession();
            if (active) {
              setAdmin(retriedAdmin);
            }
            return;
          } catch {
            // Fall through to unauthenticated state without discarding token on offline hiccup
          }
        }
        if (active) {
          if (err?.status === 401 || err?.status === 403) {
            setStoredToken(null);
          }
          setAdmin(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const result = await loginAdmin(credentials);
    setAdmin(result.admin);
    return result.admin;
  }

  function logout() {
    setStoredToken(null);
    setAdmin(null);
  }

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
