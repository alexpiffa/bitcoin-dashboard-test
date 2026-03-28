"use client";

import { DISPLAY_CURRENCY_STORAGE_KEY } from "@/lib/constants";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type DisplayCurrency = "usd" | "eur";

type CurrencyContextValue = {
  currency: DisplayCurrency;
  setCurrency: (c: DisplayCurrency) => void;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function readStoredCurrency(): DisplayCurrency {
  try {
    const raw = localStorage.getItem(DISPLAY_CURRENCY_STORAGE_KEY);
    if (raw === "eur" || raw === "usd") return raw;
  } catch {
    /* ignore */
  }
  return "usd";
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<DisplayCurrency>("usd");

  useEffect(() => {
    setCurrencyState(readStoredCurrency());
  }, []);

  const setCurrency = useCallback((c: DisplayCurrency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(DISPLAY_CURRENCY_STORAGE_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>
  );
}

export function useDisplayCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useDisplayCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
