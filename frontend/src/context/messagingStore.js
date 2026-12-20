import { createContext, useContext } from 'react';

export const MessagingContext = createContext(null);

export function useMessaging() {
  const context = useContext(MessagingContext);
  if (!context) {
    throw new Error('useMessaging must be used within a MessagingProvider');
  }
  return context;
}