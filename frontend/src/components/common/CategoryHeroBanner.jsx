/*
 * CategoryHeroBanner.jsx — Unified Deep-Blue Category Hero Banner
 * Matches the deep Sanjeevani blue gradient (#0C3C9C -> #1454C8 -> #1A56DB)
 * with realistic healthcare photography across all marketplace categories.
 */

const CATEGORY_PHOTOS = {
  medicines: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=1100&auto=format&fit=crop&q=80',
  supplements: '/images/supplements-banner-final.jpg',
  devices: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1100&auto=format&fit=crop&q=80',
  healthcare: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=1100&auto=format&fit=crop&q=80',
  rental: '/images/admin/rentals.webp',
  offers: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1100&auto=format&fit=crop&q=80',
};

export default function CategoryHeroBanner({
  category = 'medicines',
  eyebrow,
  title,
  description,
  targetId,
  ctaLabel = 'Explore products',
}) {
  const bannerPhoto = CATEGORY_PHOTOS[category] || CATEGORY_PHOTOS.medicines;

  return (
    <section
      aria-labelledby="category-hero-title"
      className="relative isolate mb-6 min-h-[240px] overflow-hidden rounded-[26px] border border-blue-200/30 bg-[#0C3C9C] shadow-[0_12px_35px_rgba(12,60,156,0.18)] sm:min-h-[270px]"
    >
      <img
        src={bannerPhoto}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C] via-[#1454C8]/95 to-[#1A56DB]/15 sm:to-[#1A56DB]/10" />

      <div className="relative flex min-h-[240px] items-center px-5 py-7 sm:min-h-[270px] sm:px-9 lg:px-12">
        <div className="max-w-xl text-white">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-100 sm:text-xs">
            {eyebrow}
          </p>
          <h1
            id="category-hero-title"
            className="mt-2 max-w-lg font-[var(--font-heading)] text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-3xl lg:text-4xl"
          >
            {title}
          </h1>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-blue-50 sm:text-sm">
            {description}
          </p>
          {targetId && (
            <a
              href={`#${targetId}`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#164EB7] shadow-sm transition hover:bg-blue-50"
            >
              {ctaLabel}
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
