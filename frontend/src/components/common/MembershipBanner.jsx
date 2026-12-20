/*
 * MembershipBanner.jsx — Sanjeevani Plus Membership Poster
 * Features the exact full graphic banner from the document (2048x725)
 * with the authentic multi-generational family, "Become a PLUS Member",
 * 5% cashback, free delivery, 2x reward points, and "Explore Now" button.
 */
import { Link } from 'react-router-dom';

const membershipBannerImg = '/images/home-plus-member-promo.png';

export default function MembershipBanner() {
  return (
    <section className="w-full" aria-label="Sanjeevani Plus Membership">
      <Link
        to="/plus"
        className="block w-full"
        title="Explore Sanjeevani Plus & Plus Pro Membership Plans"
      >
        <img
          src={membershipBannerImg}
          alt="Become a PLUS Member — Explore Now"
          className="block h-auto w-full object-contain"
          loading="lazy"
        />
      </Link>
    </section>
  );
}
