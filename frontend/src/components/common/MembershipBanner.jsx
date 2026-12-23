/*
 * MembershipBanner.jsx — Sanjeevani Plus Membership Banner
 * Static banner matching the size and clean container of KhaltiPromoBanner.jsx.
 */
import { Link } from 'react-router-dom';

const MEMBERSHIP_BANNER_IMG = '/images/membership-banner.jpg';

export default function MembershipBanner() {
  return (
    <section
      className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Sanjeevani Plus Membership"
    >
      <Link
        to="/plus"
        title="Explore Sanjeevani Plus & Plus Pro Membership Plans"
        className="block w-full overflow-hidden rounded-3xl border border-blue-100/90 bg-white shadow-xs"
      >
        <img
          src={MEMBERSHIP_BANNER_IMG}
          alt="Become a PLUS Member — And enjoy extra savings on every medicine & equipment rental order!"
          className="block h-auto w-full object-contain"
          loading="lazy"
        />
      </Link>
    </section>
  );
}
