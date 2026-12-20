/*
 * HomePage.jsx — Sanjeevani Landing Page
 *
 * Fully refined according to user design feedback:
 * 1.  Marketplace hero and compact trust strip
 * 2.  Quick Actions (Buy, Rent, Rx Upload, Nearby Pharmacies)
 * 3.  Khalti Payment Partner Banner (promo code artwork)
 * 4.  Shop by Health Concern (7 large condition cards, scrollable)
 * 5.  Deals You Manifested Are Here! (Clean campaign banner without coupon noise)
 * 6.  Trending Medicines Near You (Isolated white background PNG-style products)
 * 7.  Free Delivery Banner (Scooter delivery artwork, warm yellow/red tone, matching Khalti scale)
 * 8.  Rent Medical Equipment (Brand Blue "Select Rental Dates" button + refundable deposit)
 * 9.  Deals of the Day (With live clock timer)
 * 10. Featured Pharmaceutical Brands (Nepali DJPL, Lomus, NPL, Omnica)
 * 11. Ads in the Spotlight (Full cream-yellow section with hanging ceiling lamp & conical beam)
 * 12. Wellness Essentials of the Week
 * 13. Sanjeevani Plus Membership Poster (Authentic Asian family photo, purple & gold theme)
 * 14. How It Works (Step-by-step Buy vs. Rent flows)
 * 15. Verified Vendors Discovery
 * 16. Have a Doctor’s Prescription? (Full edge-to-edge monochromatic doctor backdrop)
 * 17. Health Educational Guides (No medical advice)
 * 18. Customer Reviews (Continuously gliding marquee, pauses on hover, draggable with mouse)
 * 19. Trust Section ("Say Goodbye to All Your Healthcare Worries With Sanjeevani!")
 */

import HomeHero from '../../components/common/HomeHero.jsx';
import ExploreDiscountsSection from '../../components/common/ExploreDiscountsSection.jsx';
import KhaltiPromoBanner from '../../components/common/KhaltiPromoBanner.jsx';
import ShopByHealthConcern from '../../components/common/ShopByHealthConcern.jsx';
import FeaturedOffersSection from '../../components/common/FeaturedOffersSection.jsx';
import DealsManifestedBanner from '../../components/common/DealsManifestedBanner.jsx';
import NewLaunches from '../../components/common/NewLaunches.jsx';
import SpotlightProductFeature from '../../components/common/SpotlightProductFeature.jsx';
import FreeDeliveryBanner from '../../components/common/FreeDeliveryBanner.jsx';
import RentEquipmentSection from '../../components/common/RentEquipmentSection.jsx';
import DealsOfTheDay from '../../components/common/DealsOfTheDay.jsx';
import FeaturedBrands from '../../components/common/FeaturedBrands.jsx';
import SpotlightProducts from '../../components/common/SpotlightProducts.jsx';
import CategoryHealthBanners from '../../components/common/CategoryHealthBanners.jsx';
import PersonalCareShowcase from '../../components/common/PersonalCareShowcase.jsx';
import WellnessEssentials from '../../components/common/WellnessEssentials.jsx';
import MembershipBanner from '../../components/common/MembershipBanner.jsx';
import HowItWorks from '../../components/common/HowItWorks.jsx';
import VerifiedVendors from '../../components/common/VerifiedVendors.jsx';
import PrescriptionCtaBand from '../../components/common/PrescriptionCtaBand.jsx';
import HealthArticles from '../../components/common/HealthArticles.jsx';
import CustomerReviews from '../../components/common/CustomerReviews.jsx';
import RunAdsPromoBanner from '../../components/common/RunAdsPromoBanner.jsx';
import TrustSection from '../../components/common/TrustSection.jsx';
import { Link } from 'react-router-dom';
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
    <div className="space-y-4 bg-[#F9F9FF] pb-14 sm:space-y-8">
      {/* 1. Marketplace hero and trust strip */}
      <HomeHero />

      {/* 2. Explore Up To 25% Discount on Selected Products (Top Discounts Bento Grid) */}
      <ExploreDiscountsSection />

      {/* 3. Official Khalti Payment Partner Promotion (Exact girl image + 10% Cashback) */}
      <KhaltiPromoBanner />

      {/* 5. Shop by Health Concern (6 official squircle category cards) */}
      <ShopByHealthConcern />

      {/* 6. Featured Offers (4 Cards: 30%, 25%, 20%, 15% OFF) */}
      <FeaturedOffersSection />

      {/* 7. Deals You Manifested Are Here! Banner */}
      <DealsManifestedBanner />

      {/* 8. Trending Medicines Near You (2 Rows x 4 Columns Grid) */}
      <NewLaunches title="Trending Medicines Near You" />

      {/* 8. Best Seller Spotlight Product Feature (Left Image, Right Description) */}
      <SpotlightProductFeature />

      {/* 9. Free Doorstep Delivery Banner (Scooter delivery artwork, warm yellow/red palette) */}
      <FreeDeliveryBanner />

      {/* 8. Rent Medical Equipment Section (Brand Blue buttons) */}
      <RentEquipmentSection />

      {/* 9. Limited Time Flash Deals of the Day (Live Clock Timer) */}
      <DealsOfTheDay />

      {/* 10. Top Pharmaceutical Brands (Nepali DJPL, Lomus, NPL, etc.) */}
      <FeaturedBrands />

      {/* 12. Ads in the Spotlight (Full cream-yellow section with hanging ceiling lamp & conical light) */}
      <SpotlightProducts />

      {/* 12. Health Category Spotlight Banners (Skin, Stomach, Heart, First Aid) */}
      <CategoryHealthBanners />

      {/* 12.5 Personal & Women's Care Showcase */}
      <PersonalCareShowcase />

      {/* 13. Sanjeevani Plus Membership Poster (Authentic Asian family photo, purple & gold theme) */}
      <MembershipBanner />

      {/* 13. Wellness Essentials of the Week */}
      <WellnessEssentials />

      {/* 14. How It Works (Buy vs. Rent flows) */}
      <HowItWorks />

      <div className="border-y border-[#e3e8f0] bg-[#f8f9fd]">
        {/* 15. Verified Vendors Discovery */}
        <VerifiedVendors />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true">
          <div className="border-t border-[#e3e8f0]" />
        </div>

        {/* 16. Prescription Upload Band */}
        <PrescriptionCtaBand />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true">
          <div className="border-t border-[#e3e8f0]" />
        </div>

        {/* 17. Health Educational Guides */}
        <HealthArticles />
      </div>

      {/* 19. Customer Reviews (Continuously gliding marquee, pauses on hover, draggable with mouse) */}
      <CustomerReviews />

      {/* 20. Run Ads on Sanjeevani Campaign Banner */}
      <RunAdsPromoBanner />

      {/* 21. Guarantees & Trust Section */}
      <TrustSection />
    </div>
  );
}
