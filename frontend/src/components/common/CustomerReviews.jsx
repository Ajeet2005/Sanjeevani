/*
 * CustomerReviews.jsx — Customer testimonials section
 */
import { useTranslation } from 'react-i18next';
import { TESTIMONIALS } from '../../data/articles.js';

export default function CustomerReviews() {
  const { t } = useTranslation();
  const reviewerPhotos = [
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=96&h=96&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=96&h=96&q=80',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=96&h=96&q=80',
  ];

  return (
    <section className="w-full border-y border-[#dedcf0] bg-[#f5f4ff] px-4 py-7 sm:px-6 sm:py-8" aria-label="Customer Reviews">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-5 text-center font-[var(--font-heading)] text-lg font-bold text-slate-900 sm:mb-6 sm:text-xl">
          {t('sections.reviewsTitle')}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6" role="list" aria-label="Customer testimonials">
          {TESTIMONIALS.map((review, index) => (
            <article
              key={review.id}
              role="listitem"
              className="flex min-h-[170px] flex-col rounded-xl border border-[#e1e2ee] bg-white p-5 shadow-sm sm:p-6"
            >
              <div role="img" aria-label="5 out of 5 stars" className="text-xs leading-none tracking-[0.04em] text-[#c66b18] sm:text-sm">
                <span aria-hidden="true">★★★★★</span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-800 sm:text-[15px]">
                “{review.review}”
              </p>
              <div className="mt-4 flex items-center gap-3 border-t-2 border-[#cbd5e1] pt-3">
                <img
                  src={reviewerPhotos[index]}
                  alt={review.name}
                  width="40"
                  height="40"
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                />
                <h3 className="text-xs font-bold leading-tight text-slate-900 sm:text-sm">{review.name}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
