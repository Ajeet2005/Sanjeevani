/*
 * SpotlightCarousel.jsx — Reusable "In The Spotlight" staggered carousel
 * Data-driven: accepts a `products` array. No product data is hardcoded here.
 * - Desktop (lg+): 4 visible slots with animated staggered elevation
 * - Tablet (md): 2 visible slots, slightly elevated, with swipe/arrow support
 * - Mobile: 1 visible card, uniform vertical alignment
 * - Circular sliding when products.length > 4; static staggered layout otherwise
 * - Cards glide horizontally and rise/settle vertically at the same time
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import ProductCard from './ProductCard.jsx';

const EASE = [0.25, 1, 0.5, 1];
const TRANSITION = { duration: 0.5, ease: EASE };
const SLIDE_DISTANCE = 260;

const cardVariants = {
  enter: (direction) => ({ x: direction * SLIDE_DISTANCE, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction * -SLIDE_DISTANCE, opacity: 0 }),
};

const SLOT_VISIBILITY = {
  0: 'hidden lg:flex',
  1: 'flex',
  2: 'hidden md:flex',
  3: 'hidden lg:flex',
};

function getViewport() {
  if (typeof window === 'undefined') return 'lg';
  if (window.matchMedia('(min-width: 1024px)').matches) return 'lg';
  if (window.matchMedia('(min-width: 768px)').matches) return 'md';
  return 'sm';
}

function getSlotMotion(slot, viewport) {
  const isMiddle = slot === 1 || slot === 2;
  if (viewport === 'sm') return { y: 0, scaleY: 1 };
  if (viewport === 'md') return isMiddle ? { y: -8, scaleY: 1.05 } : { y: 0, scaleY: 1 };
  return isMiddle ? { y: -18, scaleY: 1.08 } : { y: 24, scaleY: 1 };
}

function ArrowButton({ direction, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'prev' ? 'Previous products' : 'Next products'}
      className={`absolute top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-xl transition-all hover:scale-105 hover:text-blue-600 active:scale-95 sm:flex cursor-pointer ${className}`}
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        {direction === 'prev' ? (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        )}
      </svg>
    </button>
  );
}

export default function SpotlightCarousel({
  products = [],
  onAddToCart,
  onToggleWishlist,
  title = 'In The Spotlight',
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [viewport, setViewport] = useState(getViewport);
  const lockTimerRef = useRef(null);

  useEffect(() => {
    const lgQuery = window.matchMedia('(min-width: 1024px)');
    const mdQuery = window.matchMedia('(min-width: 768px)');
    const updateViewport = () => setViewport(getViewport());
    lgQuery.addEventListener('change', updateViewport);
    mdQuery.addEventListener('change', updateViewport);
    return () => {
      lgQuery.removeEventListener('change', updateViewport);
      mdQuery.removeEventListener('change', updateViewport);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

  const list = Array.isArray(products) ? products.filter(Boolean) : [];
  const total = list.length;

  const canSlide = total > 4;
  const slotCount = Math.min(4, total);
  const slots = Array.from({ length: slotCount }, (_, offset) => ({
    slot: offset,
    product: canSlide ? list[(currentIndex + offset) % total] : list[offset],
  }));

  const lockAnimation = () => {
    setIsAnimating(true);
    window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => setIsAnimating(false), 500);
  };

  const goNext = () => {
    if (!canSlide || isAnimating) return;
    setDirection(1);
    setCurrentIndex((index) => (index + 1) % total);
    lockAnimation();
  };

  const goPrev = () => {
    if (!canSlide || isAnimating) return;
    setDirection(-1);
    setCurrentIndex((index) => (index - 1 + total) % total);
    lockAnimation();
  };

  const handleTouchStart = (event) => {
    setTouchStartX(event.touches[0].clientX);
  };

  const handleTouchEnd = (event) => {
    if (touchStartX === null) return;
    const diff = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goPrev();
      else goNext();
    }
    setTouchStartX(null);
  };

  if (total === 0) return null;

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label={title}
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#FFE8A3] bg-gradient-to-b from-[#FFF9E6] to-[#FFF5D0] px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        {/* Soft radial glow cast downward behind the two middle slots */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[70%]"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 55% 85% at 50% 0%, rgba(253, 224, 71, 0.5) 0%, rgba(254, 243, 199, 0.28) 55%, transparent 100%)',
          }}
        />

        {/* Hanging amber pendant lamp above the two middle slots */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 z-0 flex -translate-x-1/2 flex-col items-center"
          aria-hidden="true"
        >
          <div className="h-7 w-[1.5px] bg-amber-700/80" />
          <div className="relative flex flex-col items-center">
            <div className="h-7 w-16 rounded-t-xl border-t border-amber-400 bg-gradient-to-b from-amber-700 to-amber-600 shadow-md" />
            <div className="h-1.5 w-20 rounded-full bg-amber-500 shadow-xs" />
            <div className="-mt-1 h-4 w-8 rounded-full bg-yellow-100 blur-[1px] shadow-[0_0_16px_rgba(253,224,71,0.95)]" />
          </div>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-6 flex items-center gap-2">
            <span className="rounded border border-gray-400 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-gray-600 shadow-xs">
              AD
            </span>
            <h2 className="font-[var(--font-heading)] text-xl font-black text-gray-900 sm:text-2xl">
              {title}
            </h2>
          </div>

          {/* Staggered slots */}
          <div
            className="relative"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {canSlide && (
              <ArrowButton
                direction="prev"
                onClick={goPrev}
                className="-left-1 lg:-left-3"
              />
            )}

            <div className="flex items-stretch justify-center gap-3 sm:gap-4">
              <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                {slots.map(({ slot, product }) => (
                  <motion.div
                    key={product.id}
                    layout
                    custom={direction}
                    variants={cardVariants}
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
                      <ProductCard
                        product={product}
                        onAddToCart={onAddToCart}
                        onToggleWishlist={onToggleWishlist}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {canSlide && (
              <ArrowButton
                direction="next"
                onClick={goNext}
                className="-right-1 lg:-right-3"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
