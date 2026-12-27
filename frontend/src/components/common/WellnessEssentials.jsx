/*
 * WellnessEssentials.jsx — "Wellness Essentials of the Week" product section.
 */
import { WELLNESS_ESSENTIALS } from '../../data/medicines.js';
import StickyProductShowcase from './StickyProductShowcase.jsx';

export default function WellnessEssentials() {
  return (
    <StickyProductShowcase
      categoryTitle="Wellness Essentials"
      sectionTitle="Wellness Essentials of the Week"
      sectionSubtitle="Top-rated immunity boosters, daily monitors & chronic care wellness products"
      categoryDescription="Top-rated immunity boosters, daily monitors and everyday wellness essentials from trusted partners."
      ctaLabel="Explore Wellness"
      ctaLink="/nutrition"
      seeAllLink="/nutrition"
      items={WELLNESS_ESSENTIALS}
      image="/images/showcase-wellness.jpg"
      imageAlt="Woman holding a daily wellness supplement bottle with blood pressure monitor and pill organizer"
    />
  );
}
