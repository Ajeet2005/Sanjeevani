/*
 * CustomerReviews.jsx — Customer testimonials section
 * - Smooth continuous pixel-by-pixel glide via requestAnimationFrame (balanced ~38px/s pace)
 * - Pauses smoothly on hover/drag and resumes when mouse leaves
 * - Side-by-side navigation via Left / Right arrow buttons and mouse click-and-drag
 * - Infinite seamless loop (no dots, no jarring rewind)
 * - Genuine Inter 400 italic (~10deg natural slant vs ~14deg faux skew, ~75% intensity)
 */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import '@fontsource/inter/400-italic.css';
import { TESTIMONIALS } from '../../data/articles.js';

const SPEED_PX_PER_SEC = 38;

export default function CustomerReviews() {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const floatScrollRef = useRef(0);
  const isPausedRef = useRef(false);
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  // Measure the exact pixel width of one full testimonial set (works across breakpoints)
  const getLoopWidth = (el) => {
    if (!el) return 0;
    const first = el.children[0];
    const cloneFirst = el.children[TESTIMONIALS.length];
    if (first && cloneFirst) {
      return cloneFirst.offsetLeft - first.offsetLeft;
    }
    return el.scrollWidth / 2;
  };

  // Continuous slow-to-balanced RAF glide
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isPausedRef.current && !isDownRef.current) {
        const loopWidth = getLoopWidth(el);
        if (loopWidth > 0) {
          floatScrollRef.current += SPEED_PX_PER_SEC * dt;
          if (floatScrollRef.current >= loopWidth) {
            floatScrollRef.current -= loopWidth;
          }
          el.scrollLeft = floatScrollRef.current;
        }
      } else {
        floatScrollRef.current = el.scrollLeft;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Global mouseup safety in case cursor is released outside track
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDownRef.current) {
        isDownRef.current = false;
        setIsDragging(false);
      }
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const handleMouseDown = (e) => {
    const el = trackRef.current;
    if (!el) return;
    isDownRef.current = true;
    setIsDragging(true);
    startXRef.current = e.pageX - el.offsetLeft;
    dragStartScrollRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDownRef.current) return;
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.4;
    const loopWidth = getLoopWidth(el);
    let nextScroll = dragStartScrollRef.current - walk;

    // Keep dragging bounded seamlessly inside the loop
    if (loopWidth > 0) {
      if (nextScroll < 0) {
        nextScroll += loopWidth;
        dragStartScrollRef.current += loopWidth;
      } else if (nextScroll >= loopWidth) {
        nextScroll -= loopWidth;
        dragStartScrollRef.current -= loopWidth;
      }
    }
    el.scrollLeft = nextScroll;
    floatScrollRef.current = nextScroll;
  };

  const handleMouseUp = () => {
    isDownRef.current = false;
    setIsDragging(false);
  };

  const stepByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const loopWidth = getLoopWidth(el);
    const firstCard = el.children[0];
    const stepSize = firstCard ? firstCard.offsetWidth + 20 : 400;

    if (direction < 0 && loopWidth > 0 && el.scrollLeft < stepSize) {
      el.scrollLeft += loopWidth;
      floatScrollRef.current = el.scrollLeft;
    }

    el.scrollBy({ left: direction * stepSize, behavior: 'smooth' });

    setTimeout(() => {
      if (!trackRef.current) return;
      const c = trackRef.current;
      const lw = getLoopWidth(c);
      if (lw > 0 && c.scrollLeft >= lw) {
        c.scrollLeft -= lw;
      }
      floatScrollRef.current = c.scrollLeft;
    }, 420);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Customer Reviews">
      {/* Clean section header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl" role="img" aria-label="Caregiver and patient">
            👥
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-[var(--font-heading)]">
              {t('sections.reviewsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              {t('sections.reviewsSubtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Continuous Smooth Gliding Review Track (pauses on hover/drag, supports arrows & mouse drag) */}
      <div
        className="relative group"
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
          handleMouseUp();
        }}
        role="region"
        aria-label="Customer Testimonials"
      >
        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={() => stepByCard(-1)}
          className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          aria-label="Previous testimonials"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Scrollable Loop Track (always scroll-auto so RAF updates glide without browser smooth-scroll lag) */}
        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={`flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar py-3 px-1 select-none scroll-auto ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          tabIndex={0}
        >
          {[...TESTIMONIALS, ...TESTIMONIALS].map((review, idx) => (
            <div
              key={`${review.id}-${idx}`}
              aria-hidden={idx >= TESTIMONIALS.length}
              className="w-[84vw] sm:w-[360px] lg:w-[380px] flex-shrink-0 bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-xs hover:shadow-xl hover:border-blue-200 transition-all duration-300 flex flex-col justify-between min-h-[240px] select-none"
            >
              <div>
                {/* Reviewer Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-gray-900">{review.name}</h3>
                      <span className="text-[11px] text-gray-400 font-medium">
                        {review.date} · {review.location}
                      </span>
                    </div>
                  </div>
                  <span className="bg-blue-50 text-[var(--color-primary)] text-[10px] font-black px-2.5 py-1 rounded-full border border-blue-100 flex-shrink-0">
                    {review.service}
                  </span>
                </div>

                {/* Review Text — real Inter 400 italic (~10deg natural slant vs ~14deg faux italic) */}
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed italic mt-3 line-clamp-4">
                  "{review.review}"
                </p>
              </div>

              {/* Review Footer with Rating & Verified Badge */}
              <div className="mt-5 pt-3 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-400 text-sm" aria-label="5 out of 5 stars">
                  {'★★★★★'}
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center gap-1">
                  <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Verified Patient / Caregiver
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={() => stepByCard(1)}
          className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          aria-label="Next testimonials"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
