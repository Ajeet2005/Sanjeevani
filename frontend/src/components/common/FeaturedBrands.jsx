/* Official manufacturer logos in a softly faded homepage marquee. */
import { Link } from 'react-router-dom';
import { FEATURED_BRANDS } from '../../data/brands.js';
import './FeaturedBrands.css';

function ManufacturerGroup({ duplicate = false }) {
  return (
    <div
      className={`featured-brands__group${duplicate ? ' featured-brands__group--duplicate' : ''}`}
      aria-hidden={duplicate || undefined}
    >
      {FEATURED_BRANDS.map((brand) => (
        <Link
          key={brand.id}
          to="/medicines"
          className="featured-brands__logo"
          aria-label={`Browse medicines from ${brand.name}`}
          tabIndex={duplicate ? -1 : undefined}
        >
          <img src={brand.logoUrl} alt={brand.name} loading="lazy" />
        </Link>
      ))}
    </div>
  );
}

export default function FeaturedBrands() {
  return (
    <section
      className="featured-brands mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      aria-label="Featured pharmaceutical manufacturer logos"
    >
      <div className="featured-brands__viewport">
        <div className="featured-brands__track">
          <ManufacturerGroup />
          <ManufacturerGroup duplicate />
          <ManufacturerGroup duplicate />
          <ManufacturerGroup duplicate />
        </div>
      </div>
    </section>
  );
}
