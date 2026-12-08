/*
 * accountStore.js — Account context object, preset avatars, and hook
 */
import { createContext, useContext } from 'react';

export const AccountContext = createContext(null);

export const PRESET_AVATARS = [
  { id: 'avatar-1', label: 'Classic Blue', bg: '#DBEAFE', fg: '#1A56DB', accent: '#93C5FD', variant: 'male-1' },
  { id: 'avatar-2', label: 'Care Teal', bg: '#CCFBF1', fg: '#0F766E', accent: '#5EEAD4', variant: 'female-1' },
  { id: 'avatar-3', label: 'Warm Amber', bg: '#FEF3C7', fg: '#B45309', accent: '#FCD34D', variant: 'male-2' },
  { id: 'avatar-4', label: 'Soft Violet', bg: '#EDE9FE', fg: '#5C2D91', accent: '#C4B5FD', variant: 'female-2' },
  { id: 'avatar-5', label: 'Emerald Mint', bg: '#D1FAE5', fg: '#047857', accent: '#6EE7B7', variant: 'male-3' },
  { id: 'avatar-6', label: 'Rose Care', bg: '#FFE4E6', fg: '#BE123C', accent: '#FDA4AF', variant: 'female-3' },
];

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error('useAccount must be used within an AccountProvider');
  }
  return ctx;
}
