import { Link, useSearchParams } from 'react-router-dom';
import HeroBanners from '../../components/common/HeroBanners.jsx';
import ExploreDiscountsSection from '../../components/common/ExploreDiscountsSection.jsx';
import QuickActions from '../../components/common/QuickActions.jsx';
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
import RentEquipmentPromoBanner from '../../components/common/RentEquipmentPromoBanner.jsx';
import SpotlightProducts from '../../components/common/SpotlightProducts.jsx';
import CategoryHealthBanners from '../../components/common/CategoryHealthBanners.jsx';
import WellnessEssentials from '../../components/common/WellnessEssentials.jsx';
import MembershipBanner from '../../components/common/MembershipBanner.jsx';
import HowItWorks from '../../components/common/HowItWorks.jsx';
import VerifiedVendors from '../../components/common/VerifiedVendors.jsx';
import PrescriptionCtaBand from '../../components/common/PrescriptionCtaBand.jsx';
import HealthArticles from '../../components/common/HealthArticles.jsx';
import CustomerReviews from '../../components/common/CustomerReviews.jsx';
import RunAdsPromoBanner from '../../components/common/RunAdsPromoBanner.jsx';
import TrustSection from '../../components/common/TrustSection.jsx';
import './HomePageConcepts.css';

const names = [
  'Flagship Marketplace',
  'Editorial Health Journal',
  'Discovery-First Commerce',
  'Campaign-Led Experience',
  'Product-Catalog Destination',
  'Trust & Care Ecosystem',
];

function Frame({ children, className = '' }) {
  return <div className={`concept-frame ${className}`}>{children}</div>;
}
function Band({ children, className = '' }) {
  return <section className={`concept-band ${className}`}>{children}</section>;
}
function PromoPair({ children, className = '' }) {
  return <div className={`concept-pair ${className}`}>{children}</div>;
}

function DesignOne() {
  return (
    <Frame className="design-one">
      <Band className="hero-band"><HeroBanners /></Band>
      <PromoPair className="one-intro"><Band><ExploreDiscountsSection /></Band><Band><QuickActions /></Band></PromoPair>
      <Band className="one-categories"><ShopByHealthConcern /></Band>
      <Band className="one-khalti"><KhaltiPromoBanner /></Band>
      <Band><FeaturedOffersSection /></Band>
      <Band className="one-campaign"><DealsManifestedBanner /></Band>
      <Band><NewLaunches title="Trending Medicines Near You" /></Band>
      <Band className="one-spotlight"><SpotlightProductFeature /></Band>
      <PromoPair className="one-delivery"><Band><FreeDeliveryBanner /></Band><Band><RentEquipmentPromoBanner /></Band></PromoPair>
      <Band className="one-rent"><RentEquipmentSection /></Band>
      <Band className="one-deals"><DealsOfTheDay /></Band>
      <Band><FeaturedBrands /></Band>
      <Band><SpotlightProducts /></Band>
      <Band><CategoryHealthBanners /></Band>
      <Band><WellnessEssentials /></Band>
      <Band className="one-membership"><MembershipBanner /></Band>
      <Band><HowItWorks /></Band>
      <Band><VerifiedVendors /></Band>
      <Band className="one-prescription"><PrescriptionCtaBand /></Band>
      <Band><HealthArticles /></Band>
      <Band><CustomerReviews /></Band>
      <Band><RunAdsPromoBanner /></Band>
      <Band><TrustSection /></Band>
    </Frame>
  );
}

function DesignTwo() {
  return (
    <Frame className="design-two">
      <PromoPair className="two-editorial-hero"><Band><HeroBanners /></Band><aside><QuickActions /><div className="two-side-note"><span>CARE, MADE SIMPLE</span><h2>Everyday health, thoughtfully brought together.</h2><p>Discover trusted sellers, useful essentials and flexible medical equipment rentals.</p><Link to="/medicines">Explore the marketplace ↗</Link></div></aside></PromoPair>
      <PromoPair className="two-feature-spread"><Band><ExploreDiscountsSection /></Band><Band><DealsManifestedBanner /></Band></PromoPair>
      <Band className="two-category"><ShopByHealthConcern /></Band>
      <Band className="two-offer-row"><FeaturedOffersSection /></Band>
      <PromoPair className="two-product-story"><Band><SpotlightProductFeature /></Band><Band><NewLaunches title="Trending Medicines Near You" /></Band></PromoPair>
      <Band className="two-khalti"><KhaltiPromoBanner /></Band>
      <Band><FeaturedBrands /></Band>
      <PromoPair className="two-rent-story"><Band><RentEquipmentSection /></Band><Band><RentEquipmentPromoBanner /></Band></PromoPair>
      <Band className="two-deals"><DealsOfTheDay /></Band>
      <Band><FreeDeliveryBanner /></Band>
      <Band><SpotlightProducts /></Band>
      <Band><CategoryHealthBanners /></Band>
      <PromoPair className="two-wellness"><Band><WellnessEssentials /></Band><Band><MembershipBanner /></Band></PromoPair>
      <Band><HowItWorks /></Band>
      <Band className="two-vendors"><VerifiedVendors /></Band>
      <Band><PrescriptionCtaBand /></Band>
      <PromoPair className="two-content"><Band><HealthArticles /></Band><Band><CustomerReviews /></Band></PromoPair>
      <Band><RunAdsPromoBanner /></Band>
      <Band><TrustSection /></Band>
    </Frame>
  );
}

function DesignThree() {
  return (
    <Frame className="design-three">
      <Band className="three-hero"><HeroBanners /></Band>
      <Band className="three-actions"><QuickActions /></Band>
      <Band className="three-categories"><ShopByHealthConcern /></Band>
      <PromoPair className="three-shop-first"><Band><NewLaunches title="Trending Medicines Near You" /></Band><Band><ExploreDiscountsSection /></Band></PromoPair>
      <Band><FeaturedOffersSection /></Band>
      <Band><DealsOfTheDay /></Band>
      <Band><SpotlightProductFeature /></Band>
      <Band><FeaturedBrands /></Band>
      <Band><KhaltiPromoBanner /></Band>
      <Band className="three-rent"><RentEquipmentSection /></Band>
      <Band><RentEquipmentPromoBanner /></Band>
      <Band><FreeDeliveryBanner /></Band>
      <Band><CategoryHealthBanners /></Band>
      <Band><SpotlightProducts /></Band>
      <PromoPair className="three-wellness"><Band><WellnessEssentials /></Band><Band><MembershipBanner /></Band></PromoPair>
      <Band><DealsManifestedBanner /></Band>
      <Band><VerifiedVendors /></Band>
      <Band><HowItWorks /></Band>
      <Band><PrescriptionCtaBand /></Band>
      <Band><HealthArticles /></Band>
      <Band><CustomerReviews /></Band>
      <Band><TrustSection /></Band>
      <Band><RunAdsPromoBanner /></Band>
    </Frame>
  );
}

function DesignFour() {
  return (
    <Frame className="design-four">
      <Band className="four-hero"><HeroBanners /></Band>
      <PromoPair className="four-campaign-mosaic"><Band><DealsManifestedBanner /></Band><Band><ExploreDiscountsSection /></Band><Band><KhaltiPromoBanner /></Band><Band><FreeDeliveryBanner /></Band></PromoPair>
      <Band><QuickActions /></Band>
      <Band><ShopByHealthConcern /></Band>
      <Band><FeaturedOffersSection /></Band>
      <Band><SpotlightProducts /></Band>
      <Band><DealsOfTheDay /></Band>
      <Band><NewLaunches title="Trending Medicines Near You" /></Band>
      <Band><SpotlightProductFeature /></Band>
      <PromoPair className="four-rental-campaign"><Band><RentEquipmentPromoBanner /></Band><Band><RentEquipmentSection /></Band></PromoPair>
      <Band><FeaturedBrands /></Band>
      <Band><CategoryHealthBanners /></Band>
      <Band><WellnessEssentials /></Band>
      <Band><MembershipBanner /></Band>
      <Band><VerifiedVendors /></Band>
      <Band><PrescriptionCtaBand /></Band>
      <Band><HowItWorks /></Band>
      <Band><HealthArticles /></Band>
      <Band><CustomerReviews /></Band>
      <Band><RunAdsPromoBanner /></Band>
      <Band><TrustSection /></Band>
    </Frame>
  );
}

function DesignFive() {
  return (
    <Frame className="design-five">
      <Band className="five-hero"><HeroBanners /></Band>
      <Band className="five-categories"><ShopByHealthConcern /></Band>
      <Band className="five-quick"><QuickActions /></Band>
      <Band><NewLaunches title="Trending Medicines Near You" /></Band>
      <Band><SpotlightProductFeature /></Band>
      <Band><FeaturedOffersSection /></Band>
      <Band><ExploreDiscountsSection /></Band>
      <Band><DealsOfTheDay /></Band>
      <Band><FeaturedBrands /></Band>
      <Band><SpotlightProducts /></Band>
      <Band><CategoryHealthBanners /></Band>
      <Band><WellnessEssentials /></Band>
      <Band><DealsManifestedBanner /></Band>
      <PromoPair className="five-rent-pair"><Band><RentEquipmentSection /></Band><Band><RentEquipmentPromoBanner /></Band></PromoPair>
      <Band><FreeDeliveryBanner /></Band>
      <Band><KhaltiPromoBanner /></Band>
      <Band><MembershipBanner /></Band>
      <Band><VerifiedVendors /></Band>
      <Band><HowItWorks /></Band>
      <Band><PrescriptionCtaBand /></Band>
      <Band><HealthArticles /></Band>
      <Band><CustomerReviews /></Band>
      <Band><RunAdsPromoBanner /></Band>
      <Band><TrustSection /></Band>
    </Frame>
  );
}

function DesignSix() {
  return (
    <Frame className="design-six">
      <Band className="six-hero"><HeroBanners /></Band>
      <PromoPair className="six-trust-intro"><Band><VerifiedVendors /></Band><Band><HowItWorks /></Band></PromoPair>
      <Band><QuickActions /></Band>
      <Band><PrescriptionCtaBand /></Band>
      <Band className="six-categories"><ShopByHealthConcern /></Band>
      <Band><ExploreDiscountsSection /></Band>
      <Band><NewLaunches title="Trending Medicines Near You" /></Band>
      <Band><SpotlightProductFeature /></Band>
      <Band><FeaturedOffersSection /></Band>
      <Band><DealsOfTheDay /></Band>
      <Band><FeaturedBrands /></Band>
      <Band><KhaltiPromoBanner /></Band>
      <Band><RentEquipmentSection /></Band>
      <Band><RentEquipmentPromoBanner /></Band>
      <Band><FreeDeliveryBanner /></Band>
      <Band><SpotlightProducts /></Band>
      <Band><CategoryHealthBanners /></Band>
      <Band><WellnessEssentials /></Band>
      <Band><MembershipBanner /></Band>
      <Band><DealsManifestedBanner /></Band>
      <Band><HealthArticles /></Band>
      <Band><CustomerReviews /></Band>
      <Band><RunAdsPromoBanner /></Band>
      <Band><TrustSection /></Band>
    </Frame>
  );
}

const DESIGNS = [DesignOne, DesignTwo, DesignThree, DesignFour, DesignFive, DesignSix];

export default function HomePageConcepts({ design }) {
  const Design = DESIGNS[design - 1] || DesignOne;
  return (
    <div className="home-concept-shell">
      <nav className="concept-switcher" aria-label="Landing page design comparisons">
        <div className="concept-switcher-inner">
          <div className="concept-switcher-label"><strong>SANJEEVANI</strong><span>Landing page explorations</span></div>
          <div className="concept-switcher-links">
            {names.map((name, index) => (
              <Link key={name} to={`/?design=${index + 1}`} className={design === index + 1 ? 'active' : ''}>
                <span>0{index + 1}</span>{name}
              </Link>
            ))}
          </div>
          <Link to="/" className="concept-exit">Exit preview</Link>
        </div>
      </nav>
      <div className="concept-titlebar">
        <span>DESIGN EXPLORATION / 0{design} OF 06</span>
        <h1>{names[design - 1]}</h1>
        <p>One Sanjeevani brand. Six distinct homepage compositions.</p>
      </div>
      <Design />
    </div>
  );
}
