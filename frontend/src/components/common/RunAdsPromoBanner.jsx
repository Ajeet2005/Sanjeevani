/*
 * RunAdsPromoBanner.jsx — "Run Ads on Sanjeevani"
 * Static campaign banner using the supplied high-resolution artwork with zero hover effects.
 */
const RUN_ADS_BANNER_IMG = '/images/run-ads-banner.jpg';

export default function RunAdsPromoBanner() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Advertise with Sanjeevani"
    >
      <div className="w-full overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-xs">
        <img
          src={RUN_ADS_BANNER_IMG}
          alt="Run Ads on Sanjeevani — Advertise Now"
          className="block h-auto w-full object-contain lg:h-[280px] lg:object-cover lg:object-center"
          loading="lazy"
        />
      </div>
    </section>
  );
}
