/*
 * CustomerReviews.jsx — Customer testimonials carousel
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import SanjeevaniLogo from './SanjeevaniLogo.jsx';
import { TESTIMONIALS } from '../../data/articles.js';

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
      className={`flex flex-col rounded-2xl border border-gray-200 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.18)] transition-all duration-500 ${
        prominent
          ? 'w-[340px] min-h-[400px] scale-100 opacity-100 shadow-[0_12px_30px_rgba(0,0,0,0.18)] ring-1 ring-blue-100 sm:w-[360px] sm:scale-105'
          : 'w-[300px] min-h-[350px] scale-95 opacity-70 shadow-[0_12px_30px_rgba(0,0,0,0.18)] sm:w-[320px]'
      } p-7 sm:p-8`}
    >
      <div className="mb-3 flex justify-center">
        <SanjeevaniLogo className="h-6 w-auto" />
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

export default function CustomerReviews() {
  const count = TESTIMONIALS.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(0);

  const goPrev = useCallback(() => setActive((a) => (a - 1 + count) % count), [count]);
  const goNext = useCallback(() => setActive((a) => (a + 1) % count), [count]);

  useEffect(() => {
    if (paused) return undefined;
    const id = window.setInterval(goNext, 4500);
    return () => window.clearInterval(id);
  }, [paused, count, goNext]);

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
      className="w-full bg-[#1E40AF] px-4 py-10 sm:px-6 sm:py-12"
      aria-label="Customer Reviews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <h2 className="font-[var(--font-heading)] text-2xl font-bold text-white sm:text-3xl">
            Trusted by Our Customers
          </h2>
          <p className="mt-2 text-sm text-[#E0E7FF] sm:text-base">
            Real experiences from people who trust Sanjeevani for their healthcare needs.
          </p>
        </div>

        <div className="mx-auto max-w-[1080px]">
          <div
            className="flex items-center justify-center gap-4 sm:gap-6"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="hidden sm:block">
              <TestimonialCard
                review={TESTIMONIALS[leftIdx]}
                photo={reviewerPhotos[leftIdx % reviewerPhotos.length]}
                prominent={false}
              />
            </div>
            <TestimonialCard
              review={TESTIMONIALS[active]}
              photo={reviewerPhotos[active % reviewerPhotos.length]}
              prominent={true}
            />
            <div className="hidden sm:block">
              <TestimonialCard
                review={TESTIMONIALS[rightIdx]}
                photo={reviewerPhotos[rightIdx % reviewerPhotos.length]}
                prominent={false}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setPaused(true);
                setActive(i);
                window.setTimeout(() => setPaused(false), 2000);
              }}
              aria-label={`Go to testimonial ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active ? 'w-8 bg-white' : 'w-4 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}