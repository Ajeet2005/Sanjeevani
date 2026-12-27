/*
 * DealsOfTheDay.jsx — Deals of the day with live countdown timer
 * Uses the same animated sliding mechanics as the Spotlight carousel:
 * cards glide horizontally with direction-aware Framer Motion transitions.
 */
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DEALS_OF_THE_DAY } from '../../data/deals.js';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';

const EASE = [0.25, 1, 0.5, 1];
const TRANSITION = { duration: 0.7, ease: EASE };
const SLIDE_DISTANCE = 220;
const AUTOPLAY_INTERVAL_MS = 2500;

const dealVariants = {
  enter: (direction) => ({ x: direction * SLIDE_DISTANCE, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction * -SLIDE_DISTANCE, opacity: 0 }),
};

const SLOT_VISIBILITY = {
  0: 'hidden lg:flex',
  1: 'flex',
  2: 'hidden sm:flex',
  3: 'hidden lg:flex',
};

function getViewport() {
  if (typeof window === 'undefined') return 'lg';
  if (window.matchMedia('(min-width: 1024px)').matches) return 'lg';
  if (window.matchMedia('(min-width: 640px)').matches) return 'md';
  return 'sm';
}

function getSlotMotion(slot, viewport) {
  const isMiddle = slot === 1 || slot === 2;
  if (viewport === 'sm') return { y: 0, scaleY: 1 };
  if (viewport === 'md') return isMiddle ? { y: -8, scaleY: 1.04 } : { y: 0, scaleY: 1 };
  return isMiddle ? { y: -18, scaleY: 1.06 } : { y: 16, scaleY: 1 };
}

export default function DealsOfTheDay() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [viewport, setViewport] = useState(getViewport);
  const lockTimerRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const advanceRef = useRef(null);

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

  useEffect(() => {
    const lgQuery = window.matchMedia('(min-width: 1024px)');
    const smQuery = window.matchMedia('(min-width: 640px)');
    const updateViewport = () => setViewport(getViewport());
    lgQuery.addEventListener('change', updateViewport);
    smQuery.addEventListener('change', updateViewport);
    return () => {
      lgQuery.removeEventListener('change', updateViewport);
      smQuery.removeEventListener('change', updateViewport);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

  const formatDigits = (n) => String(n).padStart(2, '0');
  const deals = Array.isArray(DEALS_OF_THE_DAY) ? DEALS_OF_THE_DAY : [];
  const total = deals.length;
  const canSlide = total > 4;
  const slotCount = Math.min(4, total);
  const slots = Array.from({ length: slotCount }, (_, offset) => ({
    slot: offset,
    deal: canSlide ? deals[(currentIndex + offset) % total] : deals[offset],
  }));

  useEffect(() => {
    advanceRef.current = (nextDirection) => {
      if (!canSlide || isAnimatingRef.current) return;
      isAnimatingRef.current = true;
      setDirection(nextDirection);
      setCurrentIndex((index) => (index + nextDirection + total) % total);
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, TRANSITION.duration * 1000);
    };
  }, [canSlide, total]);

  const goNext = () => advanceRef.current?.(1);
  const goPrev = () => advanceRef.current?.(-1);

  useEffect(() => {
    if (
      !canSlide ||
      isHovered ||
      hasFocus ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => advanceRef.current?.(1), AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canSlide, hasFocus, isHovered]);

  const handleTouchStart = (event) => setTouchStartX(event.touches[0].clientX);
  const handleTouchEnd = (event) => {
    if (touchStartX === null) return;
    const diff = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goPrev();
      else goNext();
    }
    setTouchStartX(null);
  };

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Deals of the Day"
    >
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#072B84] via-[#0B3AA4] to-[#09328E] text-white">
      <div className="px-4 sm:px-6 lg:px-8 py-5 sm:py-6 relative">
        {/* Header with Countdown Clock */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-[var(--font-heading)] leading-tight">
              {t('sections.dealsTitle')}
            </h2>
            <p className="text-xs text-blue-100/90 mt-0.5">
              {t('sections.dealsSubtitle')}
            </p>
          </div>

          {/* Clock Timer Widget */}
          <div className="inline-flex items-center self-start sm:self-auto gap-2.5 bg-black/20 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/25">
            <div className="flex items-center gap-1 text-yellow-300 font-bold text-[11px]">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{t('sections.hurry')}</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-sm sm:text-base font-black tracking-wider text-white">
              <span className="bg-white/15 px-1.5 py-0.5 rounded-md">{formatDigits(timeLeft.hours)}</span>
              <span>:</span>
              <span className="bg-white/15 px-1.5 py-0.5 rounded-md">{formatDigits(timeLeft.minutes)}</span>
              <span>:</span>
              <span className="bg-white/15 px-1.5 py-0.5 rounded-md text-yellow-300">{formatDigits(timeLeft.seconds)}</span>
            </div>
          </div>
        </div>

        {/* Animated sliding deal cards */}
        <div
          className="flex items-center gap-3 sm:gap-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setHasFocus(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
          }}
        >
          {canSlide && (
            <button
              type="button"
              onClick={goPrev}
              className="hidden sm:flex flex-shrink-0 w-9 h-9 rounded-full bg-white shadow-xl border border-gray-100 items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Previous deals"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          <div className="flex-1 min-w-0 overflow-hidden py-6">
            <div className="flex items-stretch justify-center gap-3.5 sm:gap-4">
              <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                {slots.map(({ slot, deal }) => (
                  <motion.div
                    key={deal.id}
                    layout
                    custom={direction}
                    variants={dealVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={TRANSITION}
                    className={`min-w-0 flex-1 flex-col will-change-transform ${slot === 1 || slot === 2 ? 'relative z-10' : ''} ${SLOT_VISIBILITY[slot]}`}
                  >
                    <motion.div
                      layout
                      animate={getSlotMotion(slot, viewport)}
                      transition={TRANSITION}
                      className="h-full w-full will-change-transform"
                    >
                    <div className="h-full w-full bg-white text-gray-900 rounded-2xl p-3 sm:p-3.5 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                            {deal.discountPercent}% OFF
                          </span>
                        </div>

                        <Link
                          to={`/product/${deal.id}`}
                          className="w-full h-28 flex items-center justify-center p-2 bg-gray-50 rounded-xl my-1.5 overflow-hidden"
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
                          <h3 className="text-xs sm:text-[13px] font-bold text-gray-900 hover:text-[var(--color-primary)] transition-colors line-clamp-2 min-h-[2.25rem] mt-1.5 leading-snug">
                            {deal.name}
                          </h3>
                        </Link>
                        <p className="text-[11px] text-gray-400 mt-0.5">{deal.unit}</p>

                        {/* Stock Bar */}
                        <div className="mt-2">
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

                      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
                          <span className="text-[13px] sm:text-sm font-extrabold text-[#1A56DB]">
                            {formatPrice(deal.dealPrice)}
                          </span>
                          <span className="text-[10px] text-gray-400 line-through">
                            {formatPrice(deal.originalPrice)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart({ id: deal.id, name: deal.name, price: deal.dealPrice })}
                          className="px-3 py-1 bg-[#1A56DB] hover:bg-[var(--color-primary-600)] text-white font-bold text-[10px] sm:text-[11px] rounded-lg shadow-xs transition-colors cursor-pointer flex-shrink-0 whitespace-nowrap flex items-center gap-1"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          {t('actions.addToCart')}
                        </button>
                      </div>
                    </div>
                    </motion.div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {canSlide && (
            <button
              type="button"
              onClick={goNext}
              className="hidden sm:flex flex-shrink-0 w-9 h-9 rounded-full bg-white shadow-xl border border-gray-100 items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Next deals"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
      </div>
      </div>
      </div>
    </section>
  );
}
