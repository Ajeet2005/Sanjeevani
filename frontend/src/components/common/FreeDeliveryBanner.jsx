/*
 * FreeDeliveryBanner.jsx — Healthcare Coupons Banner (HEALTH15, RENTAL20, FREEDEL)
 * Static banner matching the clean rounded container and proportions of the other homepage banners.
 */
const COUPONS_BANNER_IMG = '/images/coupons-banner.jpg';

export default function FreeDeliveryBanner() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Healthcare Coupons and Free Delivery"
    >
      <div className="w-full overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-xs">
        <img
          src={COUPONS_BANNER_IMG}
          alt="Get 15% OFF on Healthcare with HEALTH15, 20% OFF Equipment Rentals with RENTAL20, and Free Delivery with FREEDEL"
          className="block h-auto w-full object-contain lg:h-[280px] lg:object-cover lg:object-center"
          loading="lazy"
        />
      </div>
    </section>
  );
}
