/*
 * VerifiedVendors.jsx — Nearby pharmacy & supplier discovery
 * Shows local verified pharmacies in Kathmandu, Pokhara, etc.
 */
import { VERIFIED_VENDORS } from '../../data/brands.js';
import { Link } from 'react-router-dom';

const VENDOR_IMAGES = {
  'v-1': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&auto=format&fit=crop&q=80',
  'v-2': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900&auto=format&fit=crop&q=80',
  'v-3': 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900&auto=format&fit=crop&q=80',
  'v-4': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900&auto=format&fit=crop&q=80',
};

export default function VerifiedVendors() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6" aria-label="Verified Local Vendors">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-[var(--font-heading)]">
            Verified Vendors Near You
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Licensed community pharmacies and medical suppliers vetted by Sanjeevani
          </p>
        </div>

        <Link
          to="/vendors"
          className="flex flex-shrink-0 items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
        >
          <span>View All Vendors</span>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {VERIFIED_VENDORS.map((vendor) => (
          <article
            key={vendor.id}
            className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-200 hover:shadow-md"
          >
            <div className="h-28 overflow-hidden border-b border-gray-100 bg-blue-50 sm:h-32">
              <img
                src={VENDOR_IMAGES[vendor.id] || '/images/admin/vendors.webp'}
                alt={`Healthcare setting representing ${vendor.name}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/images/footer-medical-team.jpg';
                }}
              />
            </div>

            <div className="flex min-h-[126px] flex-col p-3 sm:p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[var(--color-primary)]">
                  ✓ {vendor.badge}
                </span>
                <span className="flex flex-shrink-0 items-center gap-1 text-[11px] font-bold text-gray-700">
                  <span className="text-amber-500">★</span> {vendor.rating}
                </span>
              </div>

              <h3 className="line-clamp-1 text-sm font-bold text-gray-900">
                {vendor.name}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-500">
                <svg className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                <span className="truncate">{vendor.location}</span>
              </p>

              <Link
                to="/vendors"
                className="mt-auto flex items-center justify-between border-t border-gray-100 pt-2.5 text-[11px] font-bold text-[var(--color-primary)] hover:underline"
              >
                View Store →
                <span className="text-[10px] font-medium text-gray-400">{vendor.distance}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
