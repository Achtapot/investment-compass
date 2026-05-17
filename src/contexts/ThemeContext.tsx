"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { ThemeId } from "@/types";
import { DEFAULT_THEME } from "@/lib/themes";

const STORAGE_KEY = "ic-theme-v2";

interface ThemeContextValue {
  theme:    ThemeId;
  setTheme: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
    if (stored) applyTheme(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyTheme = (id: ThemeId) => {
    setThemeState(id);
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem(STORAGE_KEY, id); } catch { /* ignore */ }
  };

  const setTheme = useCallback((id: ThemeId) => applyTheme(id), []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
