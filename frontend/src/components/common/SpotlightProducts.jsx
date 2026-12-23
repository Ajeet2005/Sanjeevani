/*
 * SpotlightProducts.jsx — Home page "In The Spotlight" data wrapper.
 * Supplies products to the reusable SpotlightCarousel component.
 */
import { useMemo } from 'react';
import SpotlightCarousel from './SpotlightCarousel.jsx';
import { MEDICINES } from '../../data/medicines.js';

export default function SpotlightProducts({ products }) {
  const spotlightProducts = useMemo(
    () => (Array.isArray(products) && products.length > 0 ? products : MEDICINES),
    [products],
  );

  return <SpotlightCarousel products={spotlightProducts} />;
}
