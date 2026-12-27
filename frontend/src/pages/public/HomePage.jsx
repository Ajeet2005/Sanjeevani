/*
 * HomePage.jsx — Sanjeevani Landing Page
 *
 * Fully refined according to user design feedback:
 * 1.  Marketplace hero and compact trust strip
 * 2.  Quick Actions (Buy, Rent, Rx Upload, Nearby Pharmacies)
 * 3.  Khalti Payment Partner Banner (promo code artwork)
 * 4.  Shop by Health Concern (4 photographic cards in a two-column grid)
 * 5.  Deals You Manifested Are Here! (Clean campaign banner without coupon noise)
 * 6.  Trending Medicines Near You (Sticky pharmacist panel with scrolling product cards)
 * 7.  Free Delivery Banner (Scooter delivery artwork, warm yellow/red tone, matching Khalti scale)
 * 8.  Rent Medical Equipment (Brand Blue "Select Rental Dates" button + refundable deposit)
 * 9.  Deals of the Day (With live clock timer)
 * 10. Featured Pharmaceutical Brands (Nepali DJPL, Lomus, NPL, Omnica)
 * 11. Ads in the Spotlight (Full cream-yellow section with hanging ceiling lamp & conical beam)
 * 12. Wellness Essentials of the Week
 * 13. Sanjeevani Plus Membership Poster (Authentic Asian family photo, purple & gold theme)
 * 14. How It Works (Step-by-step Buy vs. Rent flows)
 * 15. Verified Vendors Discovery
 * 16. Prescription upload CTA band
 * 17. Health Educational Guides (No medical advice)
 * 18. Customer Reviews (Continuously gliding marquee, pauses on hover, draggable with mouse)
 */

import HomeHero from '../../components/common/HomeHero.jsx';
import ExploreDiscountsSection from '../../components/common/ExploreDiscountsSection.jsx';
import KhaltiPromoBanner from '../../components/common/KhaltiPromoBanner.jsx';
import FeaturedOffersSection from '../../components/common/FeaturedOffersSection.jsx';
import NewLaunches from '../../components/common/NewLaunches.jsx';
import SpotlightProductFeature from '../../components/common/SpotlightProductFeature.jsx';
import FreeDeliveryBanner from '../../components/common/FreeDeliveryBanner.jsx';
import RentEquipmentSection from '../../components/common/RentEquipmentSection.jsx';
import DealsOfTheDay from '../../components/common/DealsOfTheDay.jsx';
import FeaturedBrands from '../../components/common/FeaturedBrands.jsx';
import SpotlightProducts from '../../components/common/SpotlightProducts.jsx';
import PersonalCareShowcase from '../../components/common/PersonalCareShowcase.jsx';
import WellnessEssentials from '../../components/common/WellnessEssentials.jsx';
import MembershipBanner from '../../components/common/MembershipBanner.jsx';
import VerifiedVendors from '../../components/common/VerifiedVendors.jsx';
import PrescriptionCtaBand from '../../components/common/PrescriptionCtaBand.jsx';
import HealthArticles from '../../components/common/HealthArticles.jsx';
import CustomerReviews from '../../components/common/CustomerReviews.jsx';
import RunAdsPromoBanner from '../../components/common/RunAdsPromoBanner.jsx';
import { RevealOnScroll } from '../../components/motion/MotionPrimitives.jsx';
import { useEffect } from 'react';

export default function HomePage() {
  useEffect(() => {
    document.documentElement.classList.add('home-no-scrollbar');
    document.body.classList.add('home-no-scrollbar');
    return () => {
      document.documentElement.classList.remove('home-no-scrollbar');
      document.body.classList.remove('home-no-scrollbar');
    };
  }, []);

  return (
    <div className="space-y-4 bg-white pb-14 sm:space-y-8">
      {/* 1. Marketplace hero and trust strip */}
      <HomeHero />

      {/* 2. Health category spotlights */}
      <RevealOnScroll>
        <ExploreDiscountsSection />
      </RevealOnScroll>

      {/* 3. Limited Time Flash Deals of the Day (Live Clock Timer) */}
      <RevealOnScroll>
        <DealsOfTheDay />
      </RevealOnScroll>

      {/* 6. Featured Offers (8 Cards) */}
      <RevealOnScroll>
        <FeaturedOffersSection />
      </RevealOnScroll>

      {/* 7. Featured Product Spotlight Ad: Extra Strength Pain Relief */}
      <RevealOnScroll>
        <SpotlightProductFeature />
      </RevealOnScroll>

      {/* 8. Trending Medicines Near You (Sticky pharmacist panel + two-column product grid) */}
      <RevealOnScroll className="!my-0 bg-white">
        <NewLaunches title="Trending Medicines Near You" />
      </RevealOnScroll>

      {/* 9. Free Doorstep Delivery Banner (Scooter delivery artwork, warm yellow/red palette) */}
      <RevealOnScroll className="!mt-0">
        <FreeDeliveryBanner />
      </RevealOnScroll>

      {/* 8. Rent Medical Equipment Section (Brand Blue buttons) */}
      <RevealOnScroll>
        <RentEquipmentSection />
      </RevealOnScroll>

      {/* 9. Official Khalti Payment Partner Promotion (Exact girl image + 10% Cashback) */}
      <RevealOnScroll className="!mb-0">
        <KhaltiPromoBanner />
      </RevealOnScroll>

      {/* 10. Top Pharmaceutical Brands (Nepali DJPL, Lomus, NPL, etc.) */}
      <RevealOnScroll className="!my-0">
        <FeaturedBrands />
      </RevealOnScroll>

      {/* 12. Ads in the Spotlight (Full cream-yellow section with hanging ceiling lamp & conical light) */}
      <RevealOnScroll className="!my-0">
        <SpotlightProducts />
      </RevealOnScroll>

      {/* 12.5 Personal & Women's Care Showcase */}
      <RevealOnScroll>
        <PersonalCareShowcase />
      </RevealOnScroll>

      {/* 13. Sanjeevani Plus Membership Poster (Authentic Asian family photo, purple & gold theme) */}
      <RevealOnScroll>
        <MembershipBanner />
      </RevealOnScroll>

      {/* 13. Wellness Essentials of the Week */}
      <RevealOnScroll>
        <WellnessEssentials />
      </RevealOnScroll>

      <div className="!my-0 bg-white">
        {/* 15. Verified Vendors Discovery */}
        <RevealOnScroll>
          <VerifiedVendors />
        </RevealOnScroll>

        {/* 16. Prescription Upload Band */}
        <RevealOnScroll>
          <PrescriptionCtaBand />
        </RevealOnScroll>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true">
          <div className="mx-auto h-px w-1/2 bg-[#e3e8f0]" />
        </div>

        {/* 17. Health Educational Guides */}
        <RevealOnScroll>
          <HealthArticles />
        </RevealOnScroll>
      </div>

      {/* 19. Customer Reviews (Continuously gliding marquee, pauses on hover, draggable with mouse) */}
      <RevealOnScroll>
        <CustomerReviews />
      </RevealOnScroll>

      {/* 20. Run Ads on Sanjeevani Campaign Banner */}
      <RevealOnScroll>
        <RunAdsPromoBanner />
      </RevealOnScroll>

    </div>
  );
}
