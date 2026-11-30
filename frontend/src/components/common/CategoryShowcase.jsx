/*
 * CategoryShowcase.jsx — Reusable Category Showcase Section
 * Reference UI layout:
 * - Outer softly tinted container matching category color (lighter shade of left panel)
 * - Left pastel-tinted feature panel: index counter, title, interactive filter pills,
 *   centered soft circular SVG icon, and Explore CTA
 * - Right header + strictly 3-column paged product carousel (no 4th card peeking/clipped)
 */
import { useRef, useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';

const THEME_STYLES = {
  blue: {
    outerCard: 'bg-[#F5F9FF] border-blue-100/90',
    panelBg: 'bg-[#E1EDFF]',
    indexText: 'text-blue-700/75',
    titleText: 'text-[#0C2D7F]',
    pillIdle: 'bg-white text-blue-900/80 border border-blue-200/70 hover:border-blue-400',
    pillActive: 'bg-[#1A56DB] text-white border border-[#1A56DB] shadow-xs',
    iconCircle: 'bg-white/75 text-[#1A56DB]',
    ctaBtn: 'bg-[#1A56DB] hover:bg-[#1548BE] text-white',
    seeAllText: 'text-[#1A56DB]',
  },
  teal: {
    outerCard: 'bg-[#F3FCFA] border-teal-100/90',
    panelBg: 'bg-[#D7F5EE]',
    indexText: 'text-teal-800/75',
    titleText: 'text-teal-950',
    pillIdle: 'bg-white text-teal-900/80 border border-teal-200/70 hover:border-teal-400',
    pillActive: 'bg-teal-700 text-white border border-teal-700 shadow-xs',
    iconCircle: 'bg-white/75 text-teal-700',
    ctaBtn: 'bg-teal-700 hover:bg-teal-800 text-white',
    seeAllText: 'text-teal-700',
  },
  lavender: {
    outerCard: 'bg-[#FAF7FF] border-purple-100/90',
    panelBg: 'bg-[#EDE6FF]',
    indexText: 'text-purple-800/75',
    titleText: 'text-purple-950',
    pillIdle: 'bg-white text-purple-900/80 border border-purple-200/70 hover:border-purple-400',
    pillActive: 'bg-purple-700 text-white border border-purple-700 shadow-xs',
    iconCircle: 'bg-white/75 text-purple-700',
    ctaBtn: 'bg-purple-700 hover:bg-purple-800 text-white',
    seeAllText: 'text-purple-700',
  },
  rose: {
    outerCard: 'bg-[#FFF7F8] border-rose-100/90',
    panelBg: 'bg-[#FFE4E8]',
    indexText: 'text-rose-800/75',
    titleText: 'text-rose-950',
    pillIdle: 'bg-white text-rose-900/80 border border-rose-200/70 hover:border-rose-400',
    pillActive: 'bg-rose-700 text-white border border-rose-700 shadow-xs',
    iconCircle: 'bg-white/75 text-rose-700',
    ctaBtn: 'bg-rose-700 hover:bg-rose-800 text-white',
    seeAllText: 'text-rose-700',
  },
};

export default function CategoryShowcase({
  indexLabel,
  categoryTitle,
  sectionTitle,
  sectionSubtitle,
  ctaLabel,
  ctaLink,
  seeAllLink,
  theme = 'blue',
  icon,
  filters = [],
  items = [],
  renderItem,
  ariaLabel,
}) {
  const styles = THEME_STYLES[theme] || THEME_STYLES.blue;
  const [activeFilterId, setActiveFilterId] = useState(filters[0]?.id || 'all');
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const filteredItems = useMemo(() => {
    const activeFilter = filters.find((f) => f.id === activeFilterId);
    if (!activeFilter || !activeFilter.predicate) return items;
    return items.filter(activeFilter.predicate);
  }, [items, filters, activeFilterId]);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [filteredItems.length]);

  const handleFilterClick = (filterId) => {
    setActiveFilterId(filterId);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  // Scroll by full visible row width (+ gap) so cards align cleanly to 3-column boundaries
  const scrollByPage = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth + 16), behavior: 'smooth' });
    setTimeout(updateScrollState, 350);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"
      aria-label={ariaLabel || sectionTitle}
    >
      <div className={`${styles.outerCard} rounded-3xl border shadow-[0_4px_24px_rgba(15,23,42,0.04)] p-4 sm:p-5 lg:p-6`}>
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 items-stretch">
          {/* ─── Left Pastel Category Feature Panel ─── */}
          <div
            className={`${styles.panelBg} rounded-2xl p-5 sm:p-6 lg:w-[260px] xl:w-[275px] flex-shrink-0 flex flex-col justify-between`}
          >
            <div>
              {indexLabel && (
                <span className={`block text-[11px] font-bold tracking-widest uppercase mb-1.5 ${styles.indexText}`}>
                  {indexLabel}
                </span>
              )}
              <h2 className={`text-xl sm:text-2xl font-extrabold font-[var(--font-heading)] leading-tight ${styles.titleText}`}>
                {categoryTitle}
              </h2>

              {/* Interactive Sub-Category Filter Pills */}
              {filters.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4" role="tablist" aria-label={`${categoryTitle} filters`}>
                  {filters.map((filter) => {
                    const isActive = activeFilterId === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleFilterClick(filter.id)}
                        className={`text-[11px] font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
                          isActive ? styles.pillActive : styles.pillIdle
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Centered Decorative Icon + Bottom CTA */}
            <div className="mt-6 flex flex-col items-center">
              {icon && (
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-5 shadow-2xs ${styles.iconCircle}`}>
                  {icon}
                </div>
              )}

              <Link
                to={ctaLink}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 shadow-xs transition-all active:scale-[0.98] ${styles.ctaBtn}`}
              >
                <span>{ctaLabel}</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>
          </div>

          {/* ─── Right Header + Strictly 3-Card Row Carousel ─── */}
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div className="flex items-start sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 font-[var(--font-heading)] leading-snug">
                  {sectionTitle}
                </h3>
                {sectionSubtitle && (
                  <p className="text-xs text-gray-500 mt-0.5">{sectionSubtitle}</p>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-shrink-0">
                <Link
                  to={seeAllLink || ctaLink}
                  className={`text-xs font-bold hover:underline inline-flex items-center gap-1 ${styles.seeAllText}`}
                >
                  <span>See all</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>

                {/* Inline top-right carousel controls */}
                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollByPage(-1)}
                    disabled={!canScrollLeft}
                    aria-label={`Scroll ${categoryTitle} left`}
                    className={`w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center transition-all ${
                      canScrollLeft
                        ? 'bg-white text-gray-700 hover:border-gray-300 hover:shadow-xs cursor-pointer'
                        : 'bg-white/60 text-gray-300 cursor-default'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByPage(1)}
                    disabled={!canScrollRight}
                    aria-label={`Scroll ${categoryTitle} right`}
                    className={`w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center transition-all ${
                      canScrollRight
                        ? 'bg-white text-gray-700 hover:border-gray-300 hover:shadow-xs cursor-pointer'
                        : 'bg-white/60 text-gray-300 cursor-default'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Strictly 3 equal cards visible on desktop (1 on mobile, 2 on tablet) — zero half-cut card */}
            <div
              ref={scrollRef}
              onScroll={updateScrollState}
              className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1 pt-0.5 flex-1 items-stretch"
            >
              {filteredItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] flex-shrink-0 snap-start"
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
