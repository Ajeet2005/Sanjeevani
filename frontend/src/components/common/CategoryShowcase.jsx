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

const PHOTO_MASK = 'linear-gradient(to bottom, transparent 0%, black 35%)';

// Color tokens from the Sanjeevani category card spec
// Card 01 BG #EAF1FF | Primary #1A66FF | Text #0F294A
// Card 02 BG #E3F6F3 | Primary #00796B | Text #0B3B36
// Card 03 BG #F1EAFE | Primary #7B1FA2 | Text #311042
// Card 04 BG #FCE8EC | Primary #C2185B | Text #4A0D1D
const THEME_STYLES = {
  blue: {
    outerCard: 'bg-[#F5F9FF] border-[#D6E4FF]',
    panelBg: 'bg-[#EAF1FF]',
    indexText: 'text-[#1A66FF]',
    titleText: 'text-[#0F294A]',
    pillIdle: 'bg-white text-[#1A66FF] border border-[#1A66FF]/25 hover:border-[#1A66FF]',
    pillActive: 'bg-[#1A66FF] text-white border border-[#1A66FF] shadow-xs',
    iconCircle: 'bg-white/75 text-[#1A66FF]',
    ctaBtn: 'bg-[#1A66FF] hover:bg-[#1557DB] text-white',
    seeAllText: 'text-[#1A66FF]',
  },
  teal: {
    outerCard: 'bg-[#F3FCFA] border-[#C7EDE6]',
    panelBg: 'bg-[#E3F6F3]',
    indexText: 'text-[#00796B]',
    titleText: 'text-[#0B3B36]',
    pillIdle: 'bg-white text-[#00796B] border border-[#00796B]/25 hover:border-[#00796B]',
    pillActive: 'bg-[#00796B] text-white border border-[#00796B] shadow-xs',
    iconCircle: 'bg-white/75 text-[#00796B]',
    ctaBtn: 'bg-[#00796B] hover:bg-[#006357] text-white',
    seeAllText: 'text-[#00796B]',
  },
  lavender: {
    outerCard: 'bg-[#FAF7FF] border-[#E2D5FC]',
    panelBg: 'bg-[#F1EAFE]',
    indexText: 'text-[#7B1FA2]',
    titleText: 'text-[#311042]',
    pillIdle: 'bg-white text-[#7B1FA2] border border-[#7B1FA2]/25 hover:border-[#7B1FA2]',
    pillActive: 'bg-[#7B1FA2] text-white border border-[#7B1FA2] shadow-xs',
    iconCircle: 'bg-white/75 text-[#7B1FA2]',
    ctaBtn: 'bg-[#7B1FA2] hover:bg-[#67188A] text-white',
    seeAllText: 'text-[#7B1FA2]',
  },
  rose: {
    outerCard: 'bg-[#FFF7F8] border-[#F8D0D8]',
    panelBg: 'bg-[#FCE8EC]',
    indexText: 'text-[#C2185B]',
    titleText: 'text-[#4A0D1D]',
    pillIdle: 'bg-white text-[#C2185B] border border-[#C2185B]/25 hover:border-[#C2185B]',
    pillActive: 'bg-[#C2185B] text-white border border-[#C2185B] shadow-xs',
    iconCircle: 'bg-white/75 text-[#C2185B]',
    ctaBtn: 'bg-[#C2185B] hover:bg-[#A5144D] text-white',
    seeAllText: 'text-[#C2185B]',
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
  image,
  imageAlt,
  filters = [],
  items = [],
  renderItem,
  ariaLabel,
}) {
  const styles = THEME_STYLES[theme] || THEME_STYLES.blue;
  const [activeFilterId, setActiveFilterId] = useState(filters[0]?.id || 'all');
  const [imageFailed, setImageFailed] = useState(false);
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
            className={`${styles.panelBg} rounded-2xl lg:w-[260px] xl:w-[275px] flex-shrink-0 flex flex-col justify-between relative overflow-hidden ${
              image && !imageFailed ? '' : 'p-5 sm:p-6'
            }`}
          >
            <div className={image && !imageFailed ? 'relative z-10 p-5 sm:p-6 pb-2' : ''}>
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

            {/* Full-bleed Seamless Category Visual + Overlaid Bottom CTA (or Fallback Icon) */}
            {image && !imageFailed ? (
              <div className="relative flex-1 min-h-[150px] flex flex-col justify-end -mt-2">
                <img
                  src={image}
                  alt={imageAlt || categoryTitle}
                  onError={() => setImageFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                  style={{ maskImage: PHOTO_MASK, WebkitMaskImage: PHOTO_MASK }}
                  loading="lazy"
                />
                <div className="relative z-10 px-5 sm:px-6 pb-5 sm:pb-6 pt-12">
                  <Link
                    to={ctaLink}
                    className={`w-full py-2.5 px-4 rounded-full text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-[0.98] ${styles.ctaBtn}`}
                  >
                    <span>{ctaLabel}</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            ) : (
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
            )}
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
