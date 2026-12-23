"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { ratesApi } from "@/lib/api";

type DisplayCurrency = "GBP" | "USD";

interface CurrencyContextValue {
  displayCurrency: DisplayCurrency;
  toggleCurrency: () => void;
  convert: (amount: number, fromCurrency: string) => number;
  rateLoaded: boolean;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  displayCurrency: "GBP",
  toggleCurrency: () => {},
  convert: (amount) => amount,
  rateLoaded: false,
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>("GBP");
  // Rates map: "GBP_USD" -> rate, "USD_GBP" -> rate
  const [rates, setRates] = useState<Record<string, number>>({});
  const [rateLoaded, setRateLoaded] = useState(false);

  // Restore saved preference
  useEffect(() => {
    const saved = localStorage.getItem("lumina_display_currency");
    if (saved === "GBP" || saved === "USD") setDisplayCurrency(saved);
  }, []);

  // Fetch GBP↔USD rates once on mount
  useEffect(() => {
    Promise.all([
      ratesApi.convert({ from: "GBP", to: "USD", amount: 1 }),
      ratesApi.convert({ from: "USD", to: "GBP", amount: 1 }),
    ])
      .then(([gbpUsdRes, usdGbpRes]) => {
        const gbpUsd = gbpUsdRes.data.data?.converted ?? 1.27;
        const usdGbp = usdGbpRes.data.data?.converted ?? 0.787;
        setRates({ GBP_USD: gbpUsd, USD_GBP: usdGbp });
      })
      .catch(() => {
        setRates({ GBP_USD: 1.27, USD_GBP: 0.787 });
      })
      .finally(() => setRateLoaded(true));
  }, []);

  const convert = useCallback(
    (amount: number, fromCurrency: string): number => {
      if (fromCurrency === displayCurrency) return amount;
      const key = `${fromCurrency}_${displayCurrency}`;
      const rate = rates[key];
      if (!rate) return amount;
      return amount * rate;
    },
    [displayCurrency, rates]
  );

  const toggleCurrency = useCallback(() => {
    setDisplayCurrency((prev) => {
      const next: DisplayCurrency = prev === "GBP" ? "USD" : "GBP";
      localStorage.setItem("lumina_display_currency", next);
      return next;
    });
  }, []);

  return (
    <CurrencyContext.Provider value={{ displayCurrency, toggleCurrency, convert, rateLoaded }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
