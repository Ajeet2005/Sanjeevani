/*
 * CategoryHealthBanners.jsx — Condition-Specific Care & Wellness Solutions
 *
 * Compact, sleek 3-column promotional banner strip (matching compact height ~165px–175px)
 * with full-page transitions between complete sets of 3 banners.
 */
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_HEALTH_BANNERS } from '../../data/banners.js';

const CARDS_PER_PAGE = 3;

export default function CategoryHealthBanners() {
  const pages = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < CATEGORY_HEALTH_BANNERS.length; i += CARDS_PER_PAGE) {
      chunks.push(CATEGORY_HEALTH_BANNERS.slice(i, i + CARDS_PER_PAGE));
    }
    return chunks;
  }, []);

  const totalPages = pages.length;
  const [pageIndex, setPageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handleNext = () => setPageIndex((prev) => (prev + 1) % totalPages);
  const handlePrev = () => setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);

  useEffect(() => {
    if (isPaused || totalPages <= 1) return;
    const timer = setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, totalPages]);

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"
      aria-label="Health Category Spotlights"
    >
      {/* Header Row with clean inline Prev/Next controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3.5">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
            Targeted Healthcare Categories
          </span>
          <h2 className="text-lg sm:text-xl font-black text-gray-900 font-[var(--font-heading)] mt-1">
            Condition-Specific Care &amp; Wellness Solutions
          </h2>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous category banners"
              className="w-8 h-8 rounded-full bg-white border border-gray-200 shadow-xs flex items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:border-blue-300 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next category banners"
              className="w-8 h-8 rounded-full bg-white border border-gray-200 shadow-xs flex items-center justify-center text-gray-700 hover:text-[var(--color-primary)] hover:border-blue-300 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Full-Page Sliding Viewport (compact height matching reference 3) */}
      <div
        className="relative overflow-hidden rounded-2xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="flex transition-transform duration-600 ease-out"
          style={{ transform: `translateX(-${pageIndex * 100}%)` }}
        >
          {pages.map((group, pIdx) => (
            <div
              key={pIdx}
              className="w-full flex-shrink-0 grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4"
              aria-hidden={pageIndex !== pIdx}
            >
              {group.map((banner) => (
                <div
                  key={banner.id}
                  className="h-[155px] sm:h-[170px] rounded-2xl text-white p-4 sm:p-5 flex flex-col justify-between shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-lg group"
                >
                  {/* Realistic Photographic Background Image */}
                  <img
                    src={banner.image}
                    alt={banner.headline}
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                    loading="lazy"
                  />

                  {/* High Contrast Healthcare Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${banner.overlay} pointer-events-none`} />

                  {/* Top Compact Tag */}
                  <div className="flex items-center justify-between gap-2 z-10">
                    <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 truncate">
                      {banner.tag}
                    </span>
                  </div>

                  {/* Compact Middle Content */}
                  <div className="z-10 my-auto max-w-[85%]">
                    <h3 className="text-sm sm:text-base font-extrabold font-[var(--font-heading)] leading-snug text-white drop-shadow-sm line-clamp-2">
                      {banner.headline}
                    </h3>
                    <p className="text-[11px] text-gray-100/90 mt-1 line-clamp-1 leading-snug">
                      {banner.subline}
                    </p>
                  </div>

                  {/* Compact Bottom CTA */}
                  <div className="z-10">
                    <Link
                      to={banner.ctaLink}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition-all duration-200 shadow-sm ${banner.buttonColor}`}
                    >
                      <span>{banner.ctaText}</span>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Page Indicator Dots */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3" role="tablist" aria-label="Banner page selector">
          {pages.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={pageIndex === idx}
              aria-label={`Show banner set ${idx + 1}`}
              onClick={() => setPageIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                pageIndex === idx
                  ? 'w-6 bg-[var(--color-primary)]'
                  : 'w-1.5 bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
