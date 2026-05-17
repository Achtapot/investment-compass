"use client";

import {
  createContext, useContext, useState, useEffect,
  useCallback, type ReactNode,
} from "react";

export interface User {
  email:    string;
  name:     string;
  initials: string;
}

interface AuthCtx {
  user:      User | null;
  isLoading: boolean;
  login:     (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout:    () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "ic-auth-v2";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]         = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw) as User);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      // Simulate a short network delay so the loading state is visible
      await new Promise((r) => setTimeout(r, 900));

      if (!email.includes("@") || password.length < 6) {
        return {
          ok: false,
          error: "Please enter a valid email and a password with at least 6 characters.",
        };
      }

      const rawName  = email.split("@")[0].replace(/[._-]/g, " ");
      const name     = rawName.replace(/\b\w/g, (c) => c.toUpperCase());
      const initials = name.split(" ").map((w) => w[0] ?? "").join("").toUpperCase().slice(0, 2);
      const u: User  = { email, name, initials };

      setUser(u);
      try { localStorage.setItem(KEY, JSON.stringify(u)); } catch { /* ignore */ }
      return { ok: true };
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  }, []);

  return <Ctx.Provider value={{ user, isLoading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
