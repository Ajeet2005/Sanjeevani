/*
 * SpotlightProducts.jsx — "In The Spotlight" showcase
 *
 * Strict 5-card index-based pagination:
 * - Always shows exactly 5 full cards.
 * - No horizontal pixel scrolling or partial cards.
 */
import { useState } from 'react';
import ProductCard from './ProductCard.jsx';
import { MEDICINES } from '../../data/medicines.js';

const ITEMS_PER_VIEW = 5;

export default function SpotlightProducts() {
  const [startIndex, setStartIndex] = useState(0);
  const total = MEDICINES.length;
  const maxStart = Math.max(0, total - ITEMS_PER_VIEW);

  const visibleProducts = MEDICINES.slice(startIndex, startIndex + ITEMS_PER_VIEW);

  const handleNext = () => {
    setStartIndex((prev) => {
      const next = prev + ITEMS_PER_VIEW;
      return next > maxStart ? 0 : next;
    });
  };

  const handlePrev = () => {
    setStartIndex((prev) => {
      if (prev - ITEMS_PER_VIEW < 0) return maxStart;
      return prev - ITEMS_PER_VIEW;
    });
  };

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 bg-[#FFF9E6]"
      aria-label="In The Spotlight"
    >
      <div className="relative mx-auto max-w-[1280px] overflow-hidden border-y border-[#FFE8A3] px-20 py-5 sm:px-20 sm:py-6 lg:px-20">
        {/* Ambient light */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse 95% 75% at 50% 36px, rgba(254, 240, 138, 0.6) 0%, rgba(254, 243, 199, 0.35) 45%, rgba(255, 251, 235, 0.1) 75%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'linear-gradient(180deg, rgba(254, 240, 138, 0.45) 0%, rgba(254, 243, 199, 0.22) 55%, transparent 100%)',
            clipPath: 'polygon(46% 36px, 54% 36px, 100% 100%, 0% 100%)',
            filter: 'blur(20px)',
          }}
        />

        {/* Hanging lamp */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-0">
          <div className="w-[1.5px] h-7 bg-amber-700/80" />
          <div className="relative flex flex-col items-center">
            <div className="w-16 h-7 bg-gradient-to-b from-amber-700 to-amber-600 rounded-t-xl shadow-md border-t border-amber-400" />
            <div className="w-20 h-1.5 bg-amber-500 rounded-full shadow-xs" />
            <div className="w-8 h-4 bg-yellow-100 rounded-full blur-[1px] -mt-1 shadow-[0_0_16px_rgba(253,224,71,0.95)]" />
            <div className="flex gap-3 -mt-0.5 text-amber-500 text-xs font-black opacity-90">
              <span className="-rotate-30 transform origin-top">\</span>
              <span>|</span>
              <span className="rotate-30 transform origin-top">/</span>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="mb-4 flex items-center gap-2">
            <span className="border border-gray-400 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white shadow-xs">
              Ad
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-[var(--font-heading)]">
              In The Spotlight
            </h2>
          </div>

          <div className="relative">
            {/* Left arrow in margin space */}
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Previous products"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Strict 5-card grid */}
            <div className="overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {visibleProducts.map((prod) => (
                  <div key={prod.id} className="h-full">
                    <ProductCard
                      product={prod}
                      compact
                      imageClassName="h-28 rounded-xl p-2"
                      className="h-full w-full sm:p-3.5"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right arrow in margin space */}
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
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
