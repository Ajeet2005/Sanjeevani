/*
 * PersonalCareShowcase.jsx — Sticky personal-care and women's-care products.
 */
import { MEDICINES } from '../../data/medicines.js';
import StickyProductShowcase from './StickyProductShowcase.jsx';

const PERSONAL_AND_WOMEN_ITEMS = MEDICINES.filter(
  (m) => m.category === 'skin' || m.category === 'women'
);

export default function PersonalCareShowcase() {
  return (
    <StickyProductShowcase
      categoryTitle="Personal & Women's Care"
      sectionTitle="Popular in Personal & Women's Care"
      sectionSubtitle="Dermatologist-trusted cleansers, haircare, iron & female wellness essentials"
      categoryDescription="Everyday skincare, personal-care essentials and women's wellness products from trusted partners."
      ctaLabel="Explore Personal Care"
      ctaLink="/medicines?category=skin"
      seeAllLink="/medicines?category=skin"
      items={PERSONAL_AND_WOMEN_ITEMS.slice(0, 6)}
      image="/images/showcase-personal-care.jpg"
      imageAlt="Woman holding a skincare bottle in a bright modern bathroom"
      imagePosition="center 42%"
    />
  );
}
