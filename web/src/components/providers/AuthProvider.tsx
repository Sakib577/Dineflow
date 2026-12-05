'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  apiRequest,
  clearStoredTokens,
  getStoredTokens,
  saveStoredTokens,
} from '@/lib/api';
import type { AuthUser, Restaurant, Role, SubscriptionTier } from '@/lib/types';

interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  restaurant: Restaurant | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  restaurant: Restaurant | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  registerRestaurant: (payload: {
    restaurantName: string;
    address: string;
    phone: string;
    ownerName: string;
    email: string;
    password: string;
    planTier: SubscriptionTier;
  }) => Promise<AuthUser>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function getHomePathForRole(role: Role): string {
  if (role === 'SUPER_ADMIN') return '/admin';
  return '/dashboard';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.accessToken) {
      setUser(null);
      setRestaurant(null);
      setLoading(false);
      return;
    }

    try {
      const me = await apiRequest<{
        user: AuthUser;
        restaurant: Restaurant | null;
      }>('/auth/me');
      setUser(me.user);
      setRestaurant(me.restaurant);
    } catch {
      clearStoredTokens();
      setUser(null);
      setRestaurant(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ email, password }),
    });
    saveStoredTokens({
      accessToken: res.accessToken,
      refreshToken: res.refreshToken,
    });
    setUser(res.user);
    setRestaurant(res.restaurant);
    return res.user;
  }, []);

  const registerRestaurant = useCallback(
    async (payload: {
      restaurantName: string;
      address: string;
      phone: string;
      ownerName: string;
      email: string;
      password: string;
      planTier: SubscriptionTier;
    }) => {
      const res = await apiRequest<AuthSessionResponse>(
        '/auth/register-restaurant',
        {
          method: 'POST',
          auth: false,
          body: JSON.stringify(payload),
        },
      );
      saveStoredTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      setUser(res.user);
      setRestaurant(res.restaurant);
      return res.user;
    },
    [],
  );

  const logout = useCallback(() => {
    clearStoredTokens();
    setUser(null);
    setRestaurant(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        restaurant,
        loading,
        login,
        registerRestaurant,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
