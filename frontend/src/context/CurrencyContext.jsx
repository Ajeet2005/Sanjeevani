/*
 * CurrencyContext.jsx — Live Multi-Currency Conversion (NPR, USD, EUR)
 * Fetches live NPR exchange rates from open.er-api.com with 1-hour localStorage caching
 * and safe offline fallback so product, equipment, and deal prices stay dynamic.
 */
import { useEffect, useState, useCallback } from 'react';
import { CurrencyContext, SUPPORTED_CURRENCIES } from './currencyStore.js';

const CURRENCY_STORAGE_KEY = 'sanjeevani_currency';
const RATES_CACHE_KEY = 'sanjeevani_fx_rates_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Fallback reference rates used only if live API is unreachable and no cache exists
const FALLBACK_RATES = {
  NPR: 1,
  USD: 0.0074,
  EUR: 0.0069,
};

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved === 'NPR' || saved === 'USD' || saved === 'EUR') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'NPR';
  });

  const [rates, setRates] = useState(() => {
    try {
      const cachedRaw = localStorage.getItem(RATES_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached?.rates?.USD && cached?.rates?.EUR) {
          return { NPR: 1, USD: cached.rates.USD, EUR: cached.rates.EUR };
        }
      }
    } catch {
      // Ignore invalid cache
    }
    return FALLBACK_RATES;
  });

  const [rateStatus, setRateStatus] = useState('loading'); // 'live' | 'cached' | 'fallback' | 'loading'
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage errors
    }
  }, [currency]);

  useEffect(() => {
    let active = true;

    async function loadLiveRates() {
      // Check fresh local cache first
      try {
        const cachedRaw = localStorage.getItem(RATES_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (
            cached?.rates?.USD &&
            cached?.rates?.EUR &&
            Date.now() - (cached.timestamp || 0) < CACHE_TTL_MS
          ) {
            if (active) {
              setRates({ NPR: 1, USD: cached.rates.USD, EUR: cached.rates.EUR });
              setRateStatus('live');
              setLastUpdated(cached.timestamp);
            }
            return;
          }
        }
      } catch {
        // Proceed to fetch
      }

      try {
        const res = await fetch('https://open.er-api.com/v6/latest/NPR');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const usd = data?.rates?.USD;
        const eur = data?.rates?.EUR;

        if (typeof usd === 'number' && typeof eur === 'number') {
          const freshRates = { NPR: 1, USD: usd, EUR: eur };
          const now = Date.now();
          if (active) {
            setRates(freshRates);
            setRateStatus('live');
            setLastUpdated(now);
          }
          try {
            localStorage.setItem(
              RATES_CACHE_KEY,
              JSON.stringify({ rates: freshRates, timestamp: now })
            );
          } catch {
            // Ignore storage errors
          }
          return;
        }
        throw new Error('Incomplete exchange rate response');
      } catch {
        if (active) {
          setRateStatus((prev) => (prev === 'loading' ? 'fallback' : 'cached'));
        }
      }
    }

    loadLiveRates();
    return () => {
      active = false;
    };
  }, []);

  const formatPrice = useCallback(
    (nprAmount) => {
      const amount = Number(nprAmount);
      if (Number.isNaN(amount)) return `${currency === 'NPR' ? 'Rs. ' : ''}${nprAmount}`;

      if (currency === 'NPR') {
        return `Rs. ${Math.round(amount).toLocaleString('en-US')}`;
      }

      const rate = rates[currency] || FALLBACK_RATES[currency];
      const converted = amount * rate;
      const symbol = currency === 'USD' ? '$' : '€';
      return `${symbol}${converted.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    },
    [currency, rates]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        rates,
        rateStatus,
        lastUpdated,
        formatPrice,
        supportedCurrencies: SUPPORTED_CURRENCIES,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}
