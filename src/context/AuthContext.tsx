import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi } from '../services/api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    supabase.auth.signOut().catch(() => {});
    setToken(null);
    setUser(null);
  }, []);

  const hydrateAdmin = useCallback(
    async (accessToken: string | null) => {
      if (!accessToken) {
        setToken(null);
        setUser(null);
        setIsLoading(false);
        return;
      }

      setToken(accessToken);
      try {
        const res = await adminApi.getMe();
        if (res.user.role === 'ADMIN') {
          setUser(res.user);
        } else {
          logout();
        }
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    },
    [logout]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        hydrateAdmin(data.session?.access_token ?? null);
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      hydrateAdmin(session?.access_token ?? null);
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateAdmin]);

  const login = async (email: string, password: string) => {
    const res = await adminApi.login(email, password);
    if (res.user.role !== 'ADMIN') {
      throw new Error('Access denied. Administrator clearance required.');
    }
    setToken(res.token);
    setUser(res.user);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return context;
};
