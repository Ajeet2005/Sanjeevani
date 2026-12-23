/*
 * RentEquipmentSection.jsx — Medical equipment rental showcase (02 / 04)
 * Features interactive category pills, daily rates, refundable deposit, and date picker CTA.
 */
import CategoryShowcase from './CategoryShowcase.jsx';
import EquipmentCard from './EquipmentCard.jsx';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';
import { useTranslation } from 'react-i18next';

const EQUIPMENT_FILTERS = [
  { id: 'all', label: 'All Equipment' },
  { id: 'mobility', label: 'Mobility', predicate: (e) => ['Wheelchairs', 'Mobility Aids'].includes(e.category) },
  { id: 'respiratory', label: 'Respiratory', predicate: (e) => ['Oxygen Concentrators', 'Respiratory Equipment'].includes(e.category) },
  { id: 'room', label: 'Patient care', predicate: (e) => ['Hospital Beds', 'Patient Care Equipment'].includes(e.category) },
];

export default function RentEquipmentSection() {
  const { t } = useTranslation();
  return (
    <CategoryShowcase
      indexLabel="02 / 04"
      categoryTitle={t('categories.rental')}
      sectionTitle={t('sections.rentTitle')}
      sectionSubtitle={t('sections.rentSubtitle')}
      ctaLabel="Explore Equipment"
      ctaLink="/equipment"
      seeAllLink="/equipment"
      theme="teal"
      ariaLabel="Rent Medical Equipment"
      filters={EQUIPMENT_FILTERS}
      items={RENTAL_EQUIPMENT}
      image="/images/showcase-equipment.jpg"
      imageAlt="Healthcare caregiver with wheelchair, portable oxygen concentrator, and walker for rent"
      compactCta
      compactProducts
      hideHeader
      icon={
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.149-.504 1.149-1.125v-5.432c0-.396-.216-.764-.564-.95l-4.333-2.167a1.5 1.5 0 00-.67-.158H7.5M15.75 18.75h-6M2.25 14.25h18.75" />
        </svg>
      }
      renderItem={(item) => (
        <EquipmentCard
          key={item.id}
          item={item}
          compact
          className="!w-full"
        />
      )}
    />
  );
}
