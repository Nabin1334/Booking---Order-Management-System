import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError, api, tokenStore } from "../lib/api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  sessionError: string;
  retrySession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [sessionError, setSessionError] = useState("");

  const retrySession = useCallback(async () => {
    if (!tokenStore.get()) {
      setLoading(false);
      setSessionError("");
      return;
    }
    setLoading(true);
    setSessionError("");
    try {
      setUser(await api.me());
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        tokenStore.clear();
        setUser(null);
      } else {
        setSessionError(reason instanceof Error ? reason.message : "We couldn't restore your session.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void retrySession(); }, [retrySession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login({ email, password });
    tokenStore.set(result.access_token);
    setUser(result.user);
    setSessionError("");
  }, []);
  const register = useCallback(async (name: string, email: string, password: string) => {
    const result = await api.register({ name, email, password });
    tokenStore.set(result.access_token);
    setUser(result.user);
    setSessionError("");
  }, []);
  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, sessionError, retrySession, login, register, logout }), [user, loading, sessionError, retrySession, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
