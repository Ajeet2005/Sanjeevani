/*
 * CustomerReviews.jsx — Customer testimonials carousel with smooth directional Motion transitions
 * and outer prev/next buttons that never touch the review cards.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SanjeevaniLogo from './SanjeevaniLogo.jsx';
import { TESTIMONIALS } from '../../data/articles.js';
import { MOTION_EASE, MOTION_SPRING } from '../motion/motionConfig.js';

const reviewerPhotos = [
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=96&h=96&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=96&h=96&q=80',
];

function TestimonialCard({ review, photo, prominent }) {
  return (
    <article
      className={`flex flex-col rounded-2xl border border-gray-200 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.18)] ${
        prominent
          ? 'w-full max-w-[340px] min-h-[420px] opacity-100 ring-1 ring-blue-100 sm:w-[340px] lg:w-[350px] sm:min-h-[440px] lg:min-h-[460px]'
          : 'w-[280px] min-h-[340px] opacity-75 lg:w-[300px] sm:min-h-[350px]'
      } p-6 sm:p-7`}
    >
      <div className="mb-3 flex justify-center">
        <SanjeevaniLogo className="h-9 w-auto" />
      </div>
      <div className="text-left text-xs leading-none tracking-[0.04em] text-amber-500 sm:text-sm" aria-label="5 out of 5 stars">
        <span aria-hidden="true">★★★★★</span>
      </div>
      <p className="mt-3 mb-6 flex-1 text-sm italic leading-relaxed text-slate-700 sm:text-[15px]">
        &ldquo;{review.review}&rdquo;
      </p>
      <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-3">
        <img
          src={photo}
          alt={review.name}
          width="40"
          height="40"
          loading="lazy"
          decoding="async"
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <h3 className="whitespace-nowrap text-sm font-bold leading-tight text-slate-900">
            {review.name}
          </h3>
          {review.location && (
            <p className="text-[11px] text-gray-500">{review.location}</p>
          )}
        </div>
      </div>
    </article>
  );
}

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 56 : -56,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.42,
      ease: MOTION_EASE,
    },
  },
  exit: (direction) => ({
    x: direction > 0 ? -56 : 56,
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: 0.3,
      ease: MOTION_EASE,
    },
  }),
};

export default function CustomerReviews() {
  const count = TESTIMONIALS.length;
  const [[active, direction], setSlide] = useState([0, 1]);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(0);

  const goPrev = useCallback(() => {
    setSlide(([a]) => [(a - 1 + count) % count, -1]);
  }, [count]);

  const goNext = useCallback(() => {
    setSlide(([a]) => [(a + 1) % count, 1]);
  }, [count]);

  const goTo = useCallback((index) => {
    setSlide(([a]) => {
      if (index === a) return [a, 1];
      return [index, index > a ? 1 : -1];
    });
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const id = window.setInterval(goNext, 4500);
    return () => window.clearInterval(id);
  }, [paused, goNext]);

  const pauseBriefly = () => {
    setPaused(true);
    window.setTimeout(() => setPaused(false), 2000);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const handleTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goPrev();
      else goNext();
    }
    window.setTimeout(() => setPaused(false), 2000);
  };

  const leftIdx = (active - 1 + count) % count;
  const rightIdx = (active + 1) % count;

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Customer Reviews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="rounded-3xl bg-[#1E40AF] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="font-[var(--font-heading)] text-2xl font-bold text-white sm:text-3xl">
            Trusted by Our Customers
          </h2>
          <p className="mt-2 text-sm text-[#E0E7FF] sm:text-base">
            Real experiences from people who trust Sanjeevani for their healthcare needs.
          </p>
        </div>

        {/* Flex layout guarantees prev/next arrows always stay completely outside the cards */}
        <div className="flex items-center justify-center gap-3 sm:gap-5 lg:gap-6">
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            transition={MOTION_SPRING}
            onClick={() => {
              goPrev();
              pauseBriefly();
            }}
            aria-label="Previous testimonial"
            className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1E40AF] shadow-xl border border-gray-100 cursor-pointer"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </motion.button>

          {/* Animated 3-card stage */}
          <div
            className="relative flex-1 min-w-0 max-w-[1040px] overflow-hidden py-6"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={active}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex items-center justify-center gap-4 lg:gap-6"
              >
                <div className="hidden md:block shrink-0">
                  <TestimonialCard
                    review={TESTIMONIALS[leftIdx]}
                    photo={reviewerPhotos[leftIdx % reviewerPhotos.length]}
                    prominent={false}
                  />
                </div>
                <motion.div
                  initial={{ y: 18, scale: 0.97 }}
                  animate={{ y: -10, scale: 1.06 }}
                  transition={{ duration: 0.42, ease: MOTION_EASE }}
                  className="flex justify-center w-full sm:w-auto shrink-0 will-change-transform"
                >
                  <TestimonialCard
                    review={TESTIMONIALS[active]}
                    photo={reviewerPhotos[active % reviewerPhotos.length]}
                    prominent={true}
                  />
                </motion.div>
                <div className="hidden md:block shrink-0">
                  <TestimonialCard
                    review={TESTIMONIALS[rightIdx]}
                    photo={reviewerPhotos[rightIdx % reviewerPhotos.length]}
                    prominent={false}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            transition={MOTION_SPRING}
            onClick={() => {
              goNext();
              pauseBriefly();
            }}
            aria-label="Next testimonial"
            className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1E40AF] shadow-xl border border-gray-100 cursor-pointer"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </motion.button>
        </div>

        {/* Pagination dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                goTo(i);
                pauseBriefly();
              }}
              aria-label={`Show testimonial ${i + 1}`}
              aria-current={i === active ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                i === active ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
