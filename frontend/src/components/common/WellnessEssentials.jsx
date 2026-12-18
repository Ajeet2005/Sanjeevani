/*
 * WellnessEssentials.jsx — "Wellness Essentials of the Week" (Showcase 04 / 04)
 * Soft rose-themed curated wellness, immunity, devices & ortho supports showcase.
 */
import CategoryShowcase from './CategoryShowcase.jsx';
import ProductCard from './ProductCard.jsx';
import { WELLNESS_ESSENTIALS } from '../../data/medicines.js';

const WELLNESS_FILTERS = [
  { id: 'all', label: 'All Essentials' },
  { id: 'ayurveda', label: 'Ayurveda', predicate: (w) => w.category === 'Ayurveda' },
  { id: 'devices', label: 'Health Devices', predicate: (w) => w.category === 'Health Devices' },
  { id: 'ortho', label: 'Ortho Supports', predicate: (w) => w.category === 'Ortho Supports' },
  { id: 'wellness', label: 'Daily Vitality', predicate: (w) => w.category === 'Wellness' },
];

export default function WellnessEssentials() {
  return (
    <CategoryShowcase
      indexLabel="04 / 04"
      categoryTitle="Wellness Essentials"
      sectionTitle="Wellness Essentials of the Week"
      sectionSubtitle="Top-rated immunity boosters, daily monitors & chronic care wellness products"
      ctaLabel="Explore Wellness"
      ctaLink="/nutrition"
      seeAllLink="/nutrition"
      theme="rose"
      ariaLabel="Wellness Essentials of the Week"
      filters={WELLNESS_FILTERS}
      items={WELLNESS_ESSENTIALS}
      image="/images/showcase-wellness.jpg"
      imageAlt="Woman holding a daily wellness supplement bottle with blood pressure monitor and pill organizer"
      icon={
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      }
      renderItem={(prod) => (
        <ProductCard
          key={prod.id}
          product={prod}
          className="!w-full h-full"
        />
      )}
    />
  );
}
