import { useCallback, useEffect, useState } from 'react';
import { AdvertisingContext } from './advertisingContext.js';
import {
  readAdvertisingState,
  recordDemoCampaignEvent,
  refreshDemoCampaignStatuses,
  saveAdvertisingState,
  subscribeToAdvertisingState,
} from '../utils/advertisingStore.js';

export function AdvertisingProvider({ children }) {
  const [state, setState] = useState(readAdvertisingState);

  useEffect(() => subscribeToAdvertisingState(() => setState(readAdvertisingState())), []);

  useEffect(() => {
    let lastSnapshot = JSON.stringify(readAdvertisingState());
    const timer = window.setInterval(() => {
      const refreshed = readAdvertisingState();
      const snapshot = JSON.stringify(refreshed);
      if (snapshot === lastSnapshot) return;
      lastSnapshot = snapshot;
      saveAdvertisingState(refreshed);
      setState(refreshed);
    }, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  const commit = useCallback((nextState) => {
    const refreshed = refreshDemoCampaignStatuses(nextState);
    saveAdvertisingState(refreshed);
    setState(refreshed);
    return refreshed;
  }, []);

  const recordEvent = useCallback((campaignId, eventType) => {
    const latest = readAdvertisingState();
    const next = recordDemoCampaignEvent(latest, campaignId, eventType);
    if (next !== latest) commit(next);
  }, [commit]);

  return (
    <AdvertisingContext.Provider value={{ state, commit, recordEvent }}>
      {children}
    </AdvertisingContext.Provider>
  );
}