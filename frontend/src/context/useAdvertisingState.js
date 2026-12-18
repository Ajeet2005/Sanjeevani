import { useContext } from 'react';
import { AdvertisingContext } from './advertisingContext.js';

export function useAdvertisingState() {
  const context = useContext(AdvertisingContext);
  if (!context) throw new Error('useAdvertisingState must be used within AdvertisingProvider.');
  return context;
}