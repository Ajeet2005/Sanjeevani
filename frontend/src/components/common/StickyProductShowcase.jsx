/*
 * StickyProductShowcase.jsx — Scrolling product showcase with a pinned feature image.
 */
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

export default function StickyProductShowcase({
  categoryTitle,
  sectionTitle,
  sectionSubtitle,
  categoryDescription,
  ctaLabel,
  ctaLink,
  seeAllLink,
  image,
  imageAlt,
  imagePosition = 'center 40%',
  items = [],
}) {
  const displayItems = items.length
    ? Array.from({ length: 10 }, (_, index) => items[index % items.length])
    : [];

  return (
    <section aria-label={sectionTitle} className="bg-white py-10 sm:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="font-[var(--font-heading)] text-3xl font-extrabold leading-tight tracking-tight text-[#0F294A] sm:text-4xl">
              {sectionTitle}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              {sectionSubtitle}
            </p>
          </div>

          <Link
            to={seeAllLink || ctaLink}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-[#1A56DB] transition hover:border-[#1A56DB]/30 hover:bg-[#EBF2FF]"
          >
            See all
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-32">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-[#0F294A] shadow-[0_28px_60px_rgba(10,36,83,0.22)] lg:aspect-auto lg:h-[min(84vh,760px)]">
              <img
                src={image}
                alt={imageAlt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                style={{ objectPosition: imagePosition }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#081F5F]/90 via-[#081F5F]/15 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <h3 className="font-[var(--font-heading)] text-3xl font-extrabold text-white sm:text-4xl">
                  {categoryTitle}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-6 text-white/85">
                  {categoryDescription}
                </p>
                <Link
                  to={ctaLink}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1A56DB] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1548BE]"
                >
                  {ctaLabel}
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            {displayItems.map((product, index) => (
              <ProductCard
                key={`${product.id}-${index}`}
                product={product}
                className="!w-full"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
