/*
 * SpotlightProducts.jsx — "In The Spotlight" showcase
 *
 * Full-width spotlight section with square edges:
 * - Edge-to-edge cream background and ambient light
 * - Hanging ceiling spotlight lamp fixture with glowing amber light rays
 * - Lamp light scatters widely to the left and right like a real bulb
 * - Displays strictly 4 cards per row on desktop (no cut-off 5th card peeking)
 * - Smooth previous/next navigation and drag-to-scroll
 */
import { useRef, useEffect } from 'react';
import ProductCard from './ProductCard.jsx';
import { MEDICINES } from '../../data/medicines.js';

export default function SpotlightProducts() {
  const trackRef = useRef(null);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const getStep = () => {
    if (!trackRef.current) return 280;
    const card = trackRef.current.querySelector('.spotlight-product-item');
    if (!card) return 280;
    const gap = Number.parseFloat(window.getComputedStyle(trackRef.current).columnGap) || 16;
    return card.offsetWidth + gap;
  };

  const getMaxScroll = () => {
    if (!trackRef.current) return 0;
    const step = getStep();
    const visibleCards = 5;
    const maxIndex = Math.max(0, MEDICINES.length - visibleCards);
    return maxIndex * step;
  };

  const handleNext = () => {
    if (!trackRef.current) return;
    const el = trackRef.current;
    const step = getStep();
    const maxScroll = getMaxScroll();
    if (el.scrollLeft >= maxScroll - 15) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollTo({ left: Math.min(el.scrollLeft + step, maxScroll), behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (!trackRef.current) return;
    const el = trackRef.current;
    const step = getStep();
    const maxScroll = getMaxScroll();
    if (el.scrollLeft <= 15) {
      el.scrollTo({ left: maxScroll, behavior: 'smooth' });
    } else {
      el.scrollTo({ left: Math.max(el.scrollLeft - step, 0), behavior: 'smooth' });
    }
  };

  const onMouseDown = (e) => {
    if (!trackRef.current) return;
    isDownRef.current = true;
    startXRef.current = e.pageX - trackRef.current.offsetLeft;
    scrollLeftRef.current = trackRef.current.scrollLeft;
  };

  const onMouseMove = (e) => {
    if (!isDownRef.current || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.2;
    const nextScroll = scrollLeftRef.current - walk;
    const maxScroll = getMaxScroll();
    trackRef.current.scrollLeft = Math.min(Math.max(nextScroll, 0), maxScroll);
  };

  const onMouseUp = () => {
    isDownRef.current = false;
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      isDownRef.current = false;
    };
    const handleScroll = () => {
      if (!trackRef.current) return;
      const maxScroll = getMaxScroll();
      if (trackRef.current.scrollLeft > maxScroll) {
        trackRef.current.scrollLeft = maxScroll;
      }
      if (trackRef.current.scrollLeft < 0) {
        trackRef.current.scrollLeft = 0;
      }
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    const el = trackRef.current;
    if (el) el.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      if (el) el.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 bg-[#FFF9E6]"
      aria-label="In The Spotlight"
    >
      <div className="relative mx-auto max-w-full overflow-hidden border-y border-[#FFE8A3] px-20 py-5 sm:px-20 sm:py-6 lg:px-20">

        {/* ─── Ambient Bulb Light Scattering Smoothly Across Left & Right ─── */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse 95% 75% at 50% 36px, rgba(254, 240, 138, 0.6) 0%, rgba(254, 243, 199, 0.35) 45%, rgba(255, 251, 235, 0.1) 75%, transparent 100%)',
          }}
        />

        {/* ─── Wide Angled Light Fan spreading across cards to left and right ─── */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'linear-gradient(180deg, rgba(254, 240, 138, 0.45) 0%, rgba(254, 243, 199, 0.22) 55%, transparent 100%)',
            clipPath: 'polygon(46% 36px, 54% 36px, 100% 100%, 0% 100%)',
            filter: 'blur(20px)',
          }}
        />

        {/* ─── Hanging Ceiling Spotlight Lamp ─── */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-0">
          {/* Lamp Cord */}
          <div className="w-[1.5px] h-7 bg-amber-700/80" />

          {/* Hanging Ceiling Lamp Fixture */}
          <div className="relative flex flex-col items-center">
            <div className="w-16 h-7 bg-gradient-to-b from-amber-700 to-amber-600 rounded-t-xl shadow-md border-t border-amber-400" />
            <div className="w-20 h-1.5 bg-amber-500 rounded-full shadow-xs" />
            {/* Bulb and radiating light glow */}
            <div className="w-8 h-4 bg-yellow-100 rounded-full blur-[1px] -mt-1 shadow-[0_0_16px_rgba(253,224,71,0.95)]" />
            {/* Light rays drawing spreading left, center, right */}
            <div className="flex gap-3 -mt-0.5 text-amber-500 text-xs font-black opacity-90">
              <span className="-rotate-30 transform origin-top">\</span>
              <span>|</span>
              <span className="rotate-30 transform origin-top">/</span>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="relative z-10">
          {/* Header */}
          <div className="mb-4 flex items-center gap-2">
            <span className="border border-gray-400 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white shadow-xs">
              Ad
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-[var(--font-heading)]">
              In The Spotlight
            </h2>
          </div>

          {/* Spotlight Product Cards Slider — Strictly 4 in 1 row on desktop without 5th peeking */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Left Navigation Arrow (outside product card) */}
            <button
              type="button"
              onClick={handlePrev}
              className="flex-shrink-0 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Previous products"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Scrollable Track: exact 4-card distribution */}
            <div
              ref={trackRef}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              className="flex-1 flex gap-4 overflow-x-auto no-scrollbar scroll-smooth py-0.5 select-none cursor-grab active:cursor-grabbing items-stretch"
              tabIndex={0}
            >
              {MEDICINES.map((prod) => (
                <div
                  key={prod.id}
                  className="spotlight-product-item h-full w-full flex-shrink-0 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-4rem)/5)]"
                >
                  <ProductCard
                    product={prod}
                    compact
                    imageClassName="h-28 rounded-xl p-2"
                    className="h-full w-full sm:p-3.5"
                  />
                </div>
              ))}
            </div>

            {/* Right Navigation Arrow (outside product card) */}
            <button
              type="button"
              onClick={handleNext}
              className="flex-shrink-0 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Next products"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
