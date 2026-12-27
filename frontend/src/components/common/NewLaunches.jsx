/*
 * NewLaunches.jsx — "Trending Medicines Near You" sticky product section.
 */
import { useTranslation } from 'react-i18next';
import { MEDICINES } from '../../data/medicines.js';
import StickyProductShowcase from './StickyProductShowcase.jsx';

export default function NewLaunches({ title }) {
  const { t } = useTranslation();
  const sectionTitle = title || t('sections.trendingTitle');

  return (
    <StickyProductShowcase
      categoryTitle={t('categories.medicines')}
      sectionTitle={sectionTitle}
      sectionSubtitle={t('sections.trendingSubtitle')}
      categoryDescription="Daily prescriptions and OTC essentials, verified before they reach your door."
      ctaLabel="Explore Medicines"
      ctaLink="/medicines"
      seeAllLink="/medicines"
      image="/images/showcase-medicines.jpg"
      imageAlt="Pharmacist holding a Sanjeevani medicine delivery box with tablet blister packs"
      items={MEDICINES.slice(0, 10)}
    />
  );
}
