/*
 * EquipmentCard.jsx — Rentable Medical Equipment card
 * Highlights:
 * - Rate per day in Rs.
 * - 100% Refundable security deposit
 * - Sterilization & condition guarantee
 * - Action: "Select Rental Dates" button in Sanjeevani Brand Blue (#1A56DB)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { useCurrency } from '../../context/currencyStore.js';
import WishlistHeartButton from './WishlistHeartButton.jsx';
import { MOTION_EASE } from '../motion/motionConfig.js';

export function EquipmentPlaceholder({ category }) {
  const isWheelchair = category === 'Wheelchairs';
  const isBed = category === 'Hospital Beds' || category === 'Patient Care Equipment';
  const isMobilityAid = category === 'Mobility Aids';

  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-[#DCEBFF] text-[#1A56DB]">
      <svg className="h-24 w-24" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" aria-hidden="true">
        {isWheelchair ? (
          <>
            <circle cx="20" cy="43" r="13" />
            <circle cx="41" cy="14" r="4" />
            <path d="M39 20v13H28l-5 11h20M39 24l8 6" />
          </>
        ) : isBed ? (
          <>
            <path d="M11 45V20M11 37h42v8M17 37v-9a5 5 0 0 1 5-5h11a5 5 0 0 1 5 5v9M38 31h9a6 6 0 0 1 6 6M16 45v5m36-5v5" />
          </>
        ) : isMobilityAid ? (
          <>
            <path d="M15 13v25a7 7 0 0 0 7 7h20M15 17h34M20 17l-5 28m28-28 5 28M21 45v5m26-5v5" />
          </>
        ) : (
          <>
            <rect x="17" y="9" width="30" height="42" rx="8" />
            <rect x="23" y="15" width="18" height="12" rx="3" />
            <path d="M26 21h12m-9 13h6m-10 9h14" />
            <circle cx="24" cy="54" r="2" fill="currentColor" />
            <circle cx="40" cy="54" r="2" fill="currentColor" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function EquipmentCard({ item, className = '', showSecondaryAction = false, compact = false }) {
  const { formatPrice } = useCurrency();
  const { t } = useTranslation();
  const [imageError, setImageError] = useState(false);

  if (compact) {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.22, ease: MOTION_EASE }}
        className={`${className || 'w-[240px] sm:w-[260px] flex-shrink-0'} bg-white border border-gray-100 rounded-2xl p-3 shadow-xs hover:shadow-xl transition-shadow duration-300 flex flex-col group relative select-none`}
      >
        <div className="relative">
          <div className="absolute left-2 right-2 top-2 z-10 flex min-h-8 items-center justify-between gap-2">
            <span className="truncate max-w-[140px] whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[var(--color-primary)]">
              {item.category}
            </span>
            <WishlistHeartButton
              product={{ ...item, wishlistType: 'rental' }}
              className="h-7 w-7 flex-shrink-0"
            />
          </div>

          <Link
            to={`/equipment/${item.id}`}
            className="w-full h-40 sm:h-44 rounded-xl p-2 bg-white border border-gray-50 flex items-center justify-center overflow-hidden my-1 shadow-inner group-hover:scale-105 transition-transform duration-300"
          >
            {imageError ? (
              <EquipmentPlaceholder category={item.category} />
            ) : (
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full rounded-lg object-cover"
                onError={() => setImageError(true)}
              />
            )}
          </Link>
        </div>

        <div className="flex flex-col mt-2 flex-1">
          <div>
            <Link to={`/equipment/${item.id}`} className="block">
              <h3 className="text-sm font-extrabold text-gray-900 line-clamp-1 group-hover:text-[var(--color-primary)] transition-colors font-[var(--font-heading)]">
                {item.name}
              </h3>
            </Link>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-gray-200">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-base font-black text-[var(--color-primary)] font-[var(--font-heading)] whitespace-nowrap">
                {formatPrice(item.ratePerDay)}
              </span>
              <span className="text-xs font-medium text-gray-500 whitespace-nowrap">
                Per Day
              </span>
            </div>

            <Link
              to={`/equipment/${item.id}`}
              className="mt-2.5 block w-full py-2 font-extrabold text-xs rounded-xl shadow-xs transition-all active:scale-95 bg-[var(--color-primary)] text-white hover:bg-blue-700 text-center"
            >
              Rent
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  const showConditionPill = item.condition && item.condition.length <= 24;

  return (
    <div className={`${className || 'w-[280px] sm:w-[300px]'} flex-shrink-0 bg-white border border-gray-100 rounded-3xl p-4 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group select-none`}>
      
      {/* Category & Condition Badge (single-line, no collision) */}
      <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
        <span className="bg-blue-50 text-[var(--color-primary)] text-[10px] font-bold px-2.5 py-0.5 rounded-lg border border-blue-200 whitespace-nowrap truncate">
          {item.category}
        </span>
        {showConditionPill && (
          <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 whitespace-nowrap flex-shrink-0">
            ✓ {item.condition}
          </span>
        )}
      </div>

      {/* Image Container */}
      <div className="relative w-full h-40 my-2">
        <Link
          to={`/equipment/${item.id}`}
          className="w-full h-full rounded-2xl bg-white border border-gray-50 flex items-center justify-center p-2 overflow-hidden group-hover:scale-102 transition-transform duration-200 shadow-inner block"
        >
          {imageError ? (
            <EquipmentPlaceholder category={item.category} />
          ) : (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              className="h-full w-full rounded-xl object-cover"
              onError={() => setImageError(true)}
            />
          )}
        </Link>
        <WishlistHeartButton
          product={{ ...item, wishlistType: 'rental' }}
          className="absolute right-2 top-2 z-10"
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between mt-2">
        <div>
          <Link to={`/equipment/${item.id}`} className="block">
            <h3 className="text-sm sm:text-base font-extrabold text-gray-900 line-clamp-2 min-h-[2.75rem] sm:min-h-[3rem] group-hover:text-[var(--color-primary)] transition-colors">
              {item.name}
            </h3>
          </Link>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[2.5rem] leading-relaxed">
            {item.description}
          </p>
          <p className="mt-2 text-[11px] font-semibold text-gray-500">
            {item.vendor} · {item.location}
          </p>
        </div>

        {/* Pricing block: Daily rent + Refundable deposit */}
        <div className="mt-4 pt-3 border-t border-gray-200 bg-gray-50/80 p-3 rounded-2xl space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">{t('actions.rentalRate')}</span>
            <span className="text-sm font-black text-[var(--color-primary)] font-[var(--font-heading)]">
              {formatPrice(item.ratePerDay)} <span className="text-[11px] font-normal text-gray-500">{t('actions.perDay')}</span>
            </span>
          </div>
          {item.weeklyRate && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Weekly rate</span>
              <span className="font-bold text-gray-800">{formatPrice(item.weeklyRate)}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">{t('actions.refundableDeposit')}</span>
            <span className="font-extrabold text-gray-800">
              {formatPrice(item.refundableDeposit)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400 italic">
            {t('actions.depositNote')}
          </p>
        </div>

        {/* Action Button: In Sanjeevani Brand Blue (#1A56DB) */}
        <div className="mt-3">
          <div className={showSecondaryAction ? 'grid grid-cols-2 gap-2' : ''}>
            {showSecondaryAction && (
              <Link
                to={`/equipment/${item.id}`}
                className="w-full rounded-xl border border-blue-200 py-2.5 text-center text-xs font-extrabold text-[var(--color-primary)] transition-colors hover:bg-blue-50"
              >
                View Details
              </Link>
            )}
            <Link
              to={`/equipment/${item.id}`}
              className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors text-center block"
            >
              {showSecondaryAction ? 'Rent Now' : t('actions.selectRentalDates')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
