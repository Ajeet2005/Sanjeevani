import { useEffect, useState } from 'react';
import { useCurrency } from '../../context/currencyStore.js';

export default function NetworkStatusBanner() {
  const [isOnline, setIsOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  const { rateStatus } = useCurrency();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOnline) {
    return <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-900">You are offline. Live articles and network-based services may not load; locally saved demo information remains available in this browser.</div>;
  }
  if (rateStatus === 'fallback' || rateStatus === 'cached') {
    return <div role="status" className="border-b border-blue-100 bg-blue-50 px-4 py-2 text-center text-xs text-blue-900">Live exchange rates could not be refreshed. Currency conversions may use saved or reference rates; NPR prices remain available.</div>;
  }
  return null;
}