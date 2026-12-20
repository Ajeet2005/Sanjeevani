/*
 * ExploreDiscountsSection.jsx — "Explore Exclusive Offers"
 * Open 3-card asymmetric row (no outer wrapper box) using clean PNG product images:
 * - Header: "Explore Exclusive Offers", subtitle, "View All Offers →"
 * - Left wide deep-blue card: "Exclusive Offer" pill, headline, CTA button & PNG cluster
 * - Middle soft-blue card: "Discount on Healthcare Essentials" + PNG image
 * - Right soft-blue card: "Special Price on Wellness Products" + PNG image
 */
import { Link } from 'react-router-dom';
import prod1 from '../../assets/images/products/featured_offer_prod_1.png';
import prod2 from '../../assets/images/products/featured_offer_prod_2.png';
import prod3 from '../../assets/images/products/featured_offer_prod_3.png';

export default function ExploreDiscountsSection() {
  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"
      aria-label="Explore Exclusive Offers"
    >
      {/* Header Row */}
      <div className="flex items-end sm:items-center justify-between gap-4 mb-4 sm:mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F294A] font-[var(--font-heading)] leading-tight">
            Explore Exclusive Offers
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Curated deals and special offers just for you
          </p>
        </div>

        <Link
          to="/offers"
          className="text-xs sm:text-sm font-bold text-[#0F294A] hover:text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 flex-shrink-0"
        >
          <span>View All Offers</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* 3-Card Asymmetric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* ─── Left Wide Deep-Blue Hero Offer Card ─── */}
        <div className="md:col-span-2 lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#072B84] via-[#0B3AA4] to-[#1252D4] text-white p-5 sm:p-6 flex flex-col justify-between min-h-[210px] sm:min-h-[225px] group shadow-sm">
          {/* Subtle decorative dot matrix */}
          <div
            className="pointer-events-none absolute right-6 top-4 w-28 h-20 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.85) 1.5px, transparent 1.5px)',
              backgroundSize: '12px 12px',
            }}
            aria-hidden="true"
          />
          {/* Soft pedestal glow behind product cluster */}
          <div
            className="pointer-events-none absolute -bottom-10 right-6 w-52 h-28 rounded-full bg-blue-300/25 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-[60%]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0F294A] px-3 py-1 text-[11px] font-bold shadow-xs">
              <svg className="w-3.5 h-3.5 text-[var(--color-primary)]" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              <span>Exclusive Offer</span>
            </span>

            <h3 className="mt-3 text-xl sm:text-2xl font-extrabold font-[var(--font-heading)] leading-snug">
              Up to 35% OFF on Selected Healthcare Products
            </h3>
          </div>

          <div className="relative z-10 mt-5">
            <Link
              to="/offers"
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-blue-50 text-[#0F294A] text-xs font-extrabold px-4 py-2 shadow-sm transition-all active:scale-95"
            >
              <span>Shop Exclusive Offers</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>

          {/* Product Cluster PNG on Right */}
          <div className="pointer-events-none absolute right-2 sm:right-4 bottom-0 w-[40%] max-w-[180px] select-none transition-transform duration-500 group-hover:scale-105">
            <img
              src={prod1}
              alt="Selected healthcare products on offer"
              className="w-full h-auto object-contain block ml-auto drop-shadow-[0_12px_24px_rgba(0,0,0,0.28)]"
              loading="lazy"
            />
          </div>
        </div>

        {/* ─── Middle Card: Discount on Healthcare Essentials ─── */}
        <Link
          to="/medicines"
          className="lg:col-span-3 relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-[#F7FAFF] via-[#EFF5FF] to-[#E2EEFF] p-5 flex flex-col justify-between min-h-[210px] sm:min-h-[225px] group hover:border-blue-200 hover:shadow-md transition-all"
        >
          <div
            className="pointer-events-none absolute -bottom-8 -right-8 w-36 h-24 rounded-full bg-blue-200/45 blur-xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex justify-center h-24">
            <img
              src={prod2}
              alt="Healthcare essentials on discount"
              className="h-full w-auto object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <div className="relative z-10 mt-2">
            <h3 className="text-base sm:text-[17px] font-extrabold text-[#0F294A] font-[var(--font-heading)] leading-snug">
              Discount on Healthcare Essentials
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Save more on daily care.
            </p>
          </div>
        </Link>

        {/* ─── Right Card: Special Price on Wellness Products ─── */}
        <Link
          to="/nutrition"
          className="lg:col-span-3 relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-[#F7FAFF] via-[#EEF4FF] to-[#E0ECFF] p-5 flex flex-col justify-between min-h-[210px] sm:min-h-[225px] group hover:border-blue-200 hover:shadow-md transition-all"
        >
          <div
            className="pointer-events-none absolute -bottom-8 -right-8 w-36 h-24 rounded-full bg-blue-200/40 blur-xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex justify-center h-24">
            <img
              src={prod3}
              alt="Wellness products at special prices"
              className="h-full w-auto object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <div className="relative z-10 mt-2">
            <h3 className="text-base sm:text-[17px] font-extrabold text-[#0F294A] font-[var(--font-heading)] leading-snug">
              Special Price on Wellness Products
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Stay healthy, save more.
            </p>
          </div>
        </Link>
      </div>
    </section>
  );
}
