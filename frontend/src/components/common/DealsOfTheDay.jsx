/*
 * DealsOfTheDay.jsx — Deals of the day with live countdown timer
 * Matches SpotlightProducts 4-column desktop sizing (`calc((100%-3.75rem)/4)`)
 * so all 4 deal cards sit cleanly inside one row with zero right-edge clipping.
 */
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DEALS_OF_THE_DAY } from '../../data/deals.js';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';

export default function DealsOfTheDay() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { t } = useTranslation();
  const trackRef = useRef(null);

  // Countdown timer state initialized to 21 hours 36 mins
  const [timeLeft, setTimeLeft] = useState({
    hours: 21,
    minutes: 36,
    seconds: 0,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        }
        if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        }
        if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDigits = (n) => String(n).padStart(2, '0');

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('.deal-card-item');
    const step = card ? card.offsetWidth + 20 : 280;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Deals of the Day">
      <div className="bg-gradient-to-r from-[#0C2D7F] via-[var(--color-primary)] to-[#1548BE] rounded-3xl p-6 sm:p-8 text-white shadow-lg relative">
        {/* Header with Countdown Clock */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/20">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white/15 text-yellow-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 border border-white/10">
              <span>⚡</span>
              <span>{t('sections.dealsBadge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-[var(--font-heading)]">
              {t('sections.dealsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              {t('sections.dealsSubtitle')}
            </p>
          </div>

          {/* Clock Timer Widget */}
          <div className="flex items-center gap-3 bg-black/25 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20">
            <div className="flex items-center gap-1 text-yellow-300 font-extrabold text-xs">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{t('sections.hurry')}</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-base sm:text-lg font-black tracking-wider text-white">
              <span className="bg-white/20 px-2 py-1 rounded-lg">{formatDigits(timeLeft.hours)}</span>
              <span>:</span>
              <span className="bg-white/20 px-2 py-1 rounded-lg">{formatDigits(timeLeft.minutes)}</span>
              <span>:</span>
              <span className="bg-white/20 px-2 py-1 rounded-lg text-yellow-300">{formatDigits(timeLeft.seconds)}</span>
            </div>
          </div>
        </div>

        {/* 4 Equal Columns Row (matches SpotlightProducts layout) */}
        <div className="mt-6 relative group">
          {/* Left Navigation Arrow */}
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            className="hidden sm:flex lg:hidden absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow-xl border border-gray-100 items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label="Previous deals"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div
            ref={trackRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-1"
          >
            {DEALS_OF_THE_DAY.map((deal) => (
              <div
                key={deal.id}
                className="deal-card-item w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] flex-shrink-0 snap-start bg-white text-gray-900 rounded-2xl p-4 shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-blue-50 text-[var(--color-primary)] border border-blue-200 text-[11px] font-black px-2 py-0.5 rounded-md">
                      {deal.discountPercent}% OFF
                    </span>
                    <span className="text-[11px] text-gray-400 font-medium truncate ml-2">{deal.brand}</span>
                  </div>

                  <Link
                    to={`/product/${deal.id}`}
                    className="w-full h-32 flex items-center justify-center p-2 bg-gray-50 rounded-xl my-2 overflow-hidden"
                  >
                    <img
                      src={deal.image}
                      alt={deal.name}
                      className="max-h-full max-w-full object-contain rounded-lg"
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';
                      }}
                    />
                  </Link>

                  <Link to={`/product/${deal.id}`} className="block">
                    <h3 className="text-xs sm:text-sm font-bold text-gray-900 hover:text-[var(--color-primary)] transition-colors line-clamp-2 mt-2">
                      {deal.name}
                    </h3>
                  </Link>
                  <p className="text-[11px] text-gray-400 mt-0.5">{deal.unit}</p>

                  {/* Stock Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] text-gray-500 font-medium mb-1">
                      <span>Claimed: {deal.soldPercent}%</span>
                      <span className="text-amber-600 font-bold">Few Left</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--color-primary)] rounded-full"
                        style={{ width: `${deal.soldPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <span className="text-base font-extrabold text-gray-900">
                      {formatPrice(deal.dealPrice)}
                    </span>
                    <span className="text-xs text-gray-400 line-through ml-1.5">
                      {formatPrice(deal.originalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart({ id: deal.id, name: deal.name, price: deal.dealPrice })}
                    className="px-3 py-1.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    + {t('actions.add')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Navigation Arrow */}
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            className="hidden sm:flex lg:hidden absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow-xl border border-gray-100 items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label="Next deals"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
