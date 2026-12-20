/*
 * KhaltiPromoBanner.jsx — Khalti Promotional Banner
 * Displays the supplied artwork full-width while preserving its proportions.
 */

const khaltiBannerImg = '/images/khalti-partner-promo.png';

export default function KhaltiPromoBanner() {
  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden rounded-2xl"
      aria-label="Khalti Payment Promotion"
    >
      <img
        src={khaltiBannerImg}
        alt="Pay with Khalti and get 10% discount with promo code Khalti10"
        className="block h-auto w-full rounded-2xl object-contain"
        loading="lazy"
      />
    </section>
  );
}
