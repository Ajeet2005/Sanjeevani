/*
 * themeStore.js — Theme context object and hook (separated from ThemeProvider for Fast Refresh)
 */
import { createContext, useContext } from 'react';

export const ThemeContext = createContext(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
