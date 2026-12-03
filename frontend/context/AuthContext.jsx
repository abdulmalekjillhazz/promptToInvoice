"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { API_BASE } from "@/lib/api";

const TOKEN_KEY = "token";

const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore storage errors */
  }
}

export function AuthProvider({ children }) {
  // Start null on both server and client render to avoid a hydration
  // mismatch (localStorage isn't available during server rendering); the
  // real stored token is picked up in the effect below, right before the
  // existing "validate against /api/auth/me" effect runs.
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Restore and validate any stored session token on mount.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      await Promise.resolve();
      const stored = readStoredToken();
      if (!stored) {
        if (!cancelled) {
          setToken(null);
          setUser(null);
          setIsLoaded(true);
        }
        return;
      }

      if (!cancelled) setToken(stored);

      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${stored}` },
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data.success) {
          setUser(data.user);
        } else {
          setUser(null);
          setToken(null);
          writeStoredToken(null);
        }
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const applySession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    writeStoredToken(nextToken);
    setUser(nextUser || null);
    setIsLoaded(true);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      if (!API_BASE) {
        return {
          ok: false,
          error: "Backend API URL is not configured (set NEXT_PUBLIC_API_BASE_URL).",
        };
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          return { ok: false, error: data.message || "Login failed" };
        }
        applySession(data.token, data.user);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [applySession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      if (!API_BASE) {
        return {
          ok: false,
          error: "Backend API URL is not configured (set NEXT_PUBLIC_API_BASE_URL).",
        };
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          return { ok: false, error: data.message || "Sign up failed" };
        }
        applySession(data.token, data.user);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    const currentToken = token || readStoredToken();
    if (currentToken) {
      const res = await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (!res.ok && res.status !== 401 && res.status !== 403) {
        throw new Error("The server could not revoke this session.");
      }
    }
    setToken(null);
    setUser(null);
    writeStoredToken(null);
  }, [token]);

  // Clerk-compatible: accepts (and ignores) an options arg, returns a promise.
  const getToken = useCallback(async () => readStoredToken(), []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoaded,
      isSignedIn: Boolean(token && user),
      getToken,
      setSession: applySession,
      login,
      register,
      logout,
      signOut: logout,
    }),
    [user, token, isLoaded, getToken, applySession, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}

// Drop-in replacements for the Clerk <SignedIn> / <SignedOut> components.
export function SignedIn({ children }) {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <>{children}</> : null;
}

export function SignedOut({ children }) {
  const { isSignedIn, isLoaded } = useAuth();
  return isLoaded && !isSignedIn ? <>{children}</> : null;
}
