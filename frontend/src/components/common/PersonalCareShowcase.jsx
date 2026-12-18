/*
 * PersonalCareShowcase.jsx — "Personal & Women's Care" (Showcase 03 / 04)
 * Soft lavender theme panel inspired by modern pharmacy category cards.
 */
import CategoryShowcase from './CategoryShowcase.jsx';
import ProductCard from './ProductCard.jsx';
import { MEDICINES } from '../../data/medicines.js';

const PERSONAL_AND_WOMEN_ITEMS = MEDICINES.filter(
  (m) => m.category === 'skin' || m.category === 'women'
);

const PERSONAL_CARE_FILTERS = [
  { id: 'all', label: 'All Care' },
  { id: 'skin', label: 'Skin & Haircare', predicate: (m) => m.category === 'skin' },
  { id: 'women', label: "Women's Wellness", predicate: (m) => m.category === 'women' },
  { id: 'herbal', label: 'Herbal & Natural', predicate: (m) => m.tags?.includes('#herbal') },
  { id: 'otc', label: 'Daily OTC', predicate: (m) => !m.requiresPrescription },
];

export default function PersonalCareShowcase() {
  return (
    <CategoryShowcase
      indexLabel="03 / 04"
      categoryTitle="Personal & Women's Care"
      sectionTitle="Popular in Personal & Women's Care"
      sectionSubtitle="Dermatologist-trusted cleansers, haircare, iron & female wellness essentials"
      ctaLabel="Explore Personal Care"
      ctaLink="/medicines?category=skin"
      seeAllLink="/medicines?category=skin"
      theme="lavender"
      ariaLabel="Personal and Women's Care"
      filters={PERSONAL_CARE_FILTERS}
      items={PERSONAL_AND_WOMEN_ITEMS}
      image="/images/showcase-personal-care.jpg"
      imageAlt="Woman holding a skincare bottle in a bright modern bathroom"
      icon={
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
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
