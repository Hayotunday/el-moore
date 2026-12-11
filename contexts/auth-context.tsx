"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from "react";
import * as customerAuth from "@/lib/api/customer-auth";
import type { Customer } from "@/lib/api/types";

export type User = Customer;

export interface UpdateProfileInput {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<User>;
  updateProfile: (input: UpdateProfileInput) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Guards against a corrupted or outdated cached user (e.g. left over from an
 * earlier session shape, or a partial write) reaching the rest of the app as
 * if it were a real, fully-formed user — which crashes anything that assumes
 * fields like `firstName` are always present.
 */
function isValidCachedUser(value: unknown): value is User {
  if (!value || typeof value !== "object") return false;
  const u = value as Record<string, unknown>;
  return typeof u.id === "string" && (typeof u.firstName === "string" || typeof u.email === "string");
}

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return false;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
      base64 += "=";
    }
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    const payload = JSON.parse(jsonPayload);
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now() + 10000;
  } catch {
    return false;
  }
}

const USER_STORAGE_KEY = "el-moore-customer-user";

/*
 * The signed-in session lives in a tiny external store read with
 * useSyncExternalStore. The server (and the hydrating client) sees "loading,
 * signed out", matching the server HTML; right after hydration React reads the
 * session restored from localStorage. No state is set inside an effect.
 */
interface Session {
  user: User | null;
  isLoading: boolean;
}

const SERVER_SESSION: Session = { user: null, isLoading: true };
let clientSession: Session | null = null;
const listeners = new Set<() => void>();

/** Reads the cached user once, dropping a corrupted cache and its token. */
function restoreSession(): Session {
  const token = customerAuth.getCustomerToken();
  const cachedUser = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!token || !cachedUser) return { user: null, isLoading: false };
  try {
    const parsed: unknown = JSON.parse(cachedUser);
    if (isValidCachedUser(parsed)) return { user: parsed, isLoading: false };
  } catch {
    // Unparseable cache: cleared below like an invalid one.
  }
  customerAuth.setCustomerToken(null);
  window.localStorage.removeItem(USER_STORAGE_KEY);
  return { user: null, isLoading: false };
}

const getSession = () => (clientSession ??= restoreSession());
const getServerSession = () => SERVER_SESSION;
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

/** Updates the cached user and every subscriber. */
function setSessionUser(user: User | null) {
  if (user) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  else window.localStorage.removeItem(USER_STORAGE_KEY);
  clientSession = { user, isLoading: false };
  listeners.forEach((notify) => notify());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useSyncExternalStore(subscribe, getSession, getServerSession);

  // A restored session whose access token has expired: refresh it silently in
  // the background, without signing the user out eagerly.
  useEffect(() => {
    const token = customerAuth.getCustomerToken();
    if (getSession().user && token && isTokenExpired(token)) {
      customerAuth.refreshCustomerOnce().catch(() => {
        // Handled by onCustomerAuthExpired if the refresh token is also invalid.
      });
    }
  }, []);

  // If a background request's silent token refresh fails (the refresh-token
  // cookie itself expired), drop the stale in-memory user right away instead of
  // leaving the UI looking signed in while every request keeps 401ing.
  useEffect(() => customerAuth.onCustomerAuthExpired(() => setSessionUser(null)), []);

  const login = async (email: string, password: string) => {
    const { customer } = await customerAuth.loginCustomer(email, password);
    setSessionUser(customer);
    return customer;
  };

  const logout = async () => {
    await customerAuth.logoutCustomer();
    setSessionUser(null);
  };

  const refreshProfile = async () => {
    const freshUser = await customerAuth.getCustomerProfile();
    setSessionUser(freshUser);
    return freshUser;
  };

  const updateProfile = async (input: UpdateProfileInput) => {
    const updatedUser = await customerAuth.updateMyProfile(input);
    setSessionUser(updatedUser);
    return updatedUser;
  };

  const value: AuthContextType = { user, isLoading, login, logout, refreshProfile, updateProfile };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
