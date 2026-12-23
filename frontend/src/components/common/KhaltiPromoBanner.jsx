/*
 * KhaltiPromoBanner.jsx — Khalti Promotional Banner
 * Static, non-clickable banner using the unstretched Khalti by IME artwork.
 */
const KHALTI_BANNER_IMG = '/images/khalti-banner-1024x300.jpg';

export default function KhaltiPromoBanner() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Khalti Payment Promotion"
    >
      <div className="w-full overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-xs">
        <img
          src={KHALTI_BANNER_IMG}
          alt="Pay with Khalti by IME and get 10% discount with promo code Khalti10"
          className="block h-auto w-full object-contain"
          loading="lazy"
        />
      </div>
    </section>
  );
}
