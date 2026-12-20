/*
 * NewLaunches.jsx — "Trending Medicines Near You" (Showcase 01 / 04)
 * Uses the blue Sanjeevani category showcase with a curated medicine selection.
 */
import CategoryShowcase from './CategoryShowcase.jsx';
import ProductCard from './ProductCard.jsx';
import { MEDICINES } from '../../data/medicines.js';
import { useTranslation } from 'react-i18next';

export default function NewLaunches({ title }) {
  const { t } = useTranslation();
  const resolvedTitle = title || t('sections.trendingTitle');
  return (
    <CategoryShowcase
      indexLabel="01 / 04"
      categoryTitle={t('categories.medicines')}
      sectionTitle={resolvedTitle}
      sectionSubtitle={t('sections.trendingSubtitle')}
      ctaLabel="Explore Medicines"
      ctaLink="/medicines"
      seeAllLink="/medicines"
      theme="blue"
      ariaLabel={resolvedTitle}
      items={MEDICINES}
      image="/images/showcase-medicines.jpg"
      imageAlt="Pharmacist holding a Sanjeevani medicine delivery box with tablet blister packs"
      compactCta
      compactProducts
      icon={
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M9 12h6m-3-3v6m-7.5 3.75h15A2.25 2.25 0 0021.75 16.5v-9A2.25 2.25 0 0019.5 5.25h-15A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
        </svg>
      }
      renderItem={(prod) => (
        <ProductCard
          key={prod.id}
          product={prod}
          compact
          className="!w-full h-full"
        />
      )}
    />
  );
}
