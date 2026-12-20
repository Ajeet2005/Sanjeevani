import { createContext, useContext } from 'react';

export const ProductEngagementContext = createContext(null);

export function useProductEngagement() {
  const context = useContext(ProductEngagementContext);
  if (!context) throw new Error('useProductEngagement must be used within a ProductEngagementProvider');
  return context;
}