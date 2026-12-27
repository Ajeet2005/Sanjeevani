/*
 * RentEquipmentSection.jsx — Filterable equipment rentals with daily rates and refundable deposits.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  const [activeFilterId, setActiveFilterId] = useState('all');
  const activeFilter = EQUIPMENT_FILTERS.find((filter) => filter.id === activeFilterId);
  const filteredEquipment = activeFilter?.predicate
    ? RENTAL_EQUIPMENT.filter(activeFilter.predicate)
    : RENTAL_EQUIPMENT;
  const displayEquipment = filteredEquipment.slice(0, 6);

  return (
    <section aria-label="Rent Medical Equipment" className="bg-[#F5F9FF] py-12 sm:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="font-[var(--font-heading)] text-3xl font-extrabold leading-tight tracking-tight text-[#0F294A] sm:text-4xl">
              {t('sections.rentTitle')}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              {t('sections.rentSubtitle')}
            </p>
          </div>
          <Link
            to="/equipment"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#1A56DB] transition hover:border-[#1A56DB]/30 hover:bg-[#EBF2FF]"
          >
            Explore Equipment
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>

        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter equipment by use">
          {EQUIPMENT_FILTERS.map((filter) => {
            const active = activeFilterId === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilterId(filter.id)}
                className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'border-[#1A56DB] bg-[#1A56DB] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#1A56DB]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {displayEquipment.map((item, index) => (
            <EquipmentCard key={`${item.id}-${index}`} item={item} className="!w-full" />
          ))}
        </div>
      </div>
    </section>
  );
}
