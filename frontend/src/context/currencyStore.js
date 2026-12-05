/*
 * currencyStore.js — Currency context object, supported currencies, and hook
 * Separated from CurrencyProvider for React Fast Refresh compatibility.
 */
import { createContext, useContext } from 'react';

export const CurrencyContext = createContext(null);

export const SUPPORTED_CURRENCIES = [
  { code: 'NPR', name: 'Nepalese Rupee', symbol: 'Rs.' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
];

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
}
