/*
 * FeaturedOffersSection.jsx — "Featured Offers"
 * Clean 4-column white product cards matching the marketplace card layout:
 * - Section heading, subtitle, and "View All →" link
 * - Product image with top-left blue discount badge
 * - Title, star rating with review count
 * - Bold NPR price + strikethrough MRP + blue "Add to Cart" button
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import prod1 from '../../assets/images/products/featured_offer_prod_1.png';
import prod2 from '../../assets/images/products/featured_offer_prod_2.png';
import prod3 from '../../assets/images/products/featured_offer_prod_3.png';
import prod4 from '../../assets/images/products/featured_offer_prod_4.png';

const FEATURED_OFFER_PRODUCTS = [
  {
    id: 'featured-omron-bp',
    name: 'Omron HEM-7120 Digital BP Monitor',
    brand: 'Omron',
    discountPercent: 25,
    rating: 4.9,
    reviewsCount: 218,
    price: 3450,
    mrp: 4600,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod1,
  },
  {
    id: 'featured-omega-duo',
    name: 'Daily Omega-3 & Multivitamin Duo',
    brand: 'Sanjeevani Wellness',
    discountPercent: 30,
    rating: 4.8,
    reviewsCount: 146,
    price: 1890,
    mrp: 2700,
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod2,
  },
  {
    id: 'featured-barrier-cleanser',
    name: 'DermaHydrate Daily Barrier Cleanser',
    brand: 'DermaHydrate',
    discountPercent: 18,
    rating: 4.7,
    reviewsCount: 94,
    price: 1480,
    mrp: 1800,
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod3,
  },
  {
    id: 'featured-accuchek-strips',
    name: 'Accu-Chek Active Test Strips (50s)',
    brand: 'Roche Diabetes',
    discountPercent: 35,
    rating: 4.9,
    reviewsCount: 312,
    price: 1290,
    mrp: 1980,
    image: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod4,
  },
];

export default function FeaturedOffersSection() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [addedId, setAddedId] = useState(null);

  const handleAdd = (product) => {
    if (!addToCart({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      mrp: product.mrp,
      image: product.image,
    })) {
      return;
    }
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5"
      aria-label="Featured Offers"
    >
      <div className="flex items-end sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-[var(--font-heading)]">
            Featured Offers
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Best-selling healthcare products with verified vendor discounts.
          </p>
        </div>

        <Link
          to="/medicines"
          className="text-xs sm:text-sm font-bold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 flex-shrink-0"
        >
          <span>View All</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* 4-Column Product Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {FEATURED_OFFER_PRODUCTS.map((product) => {
          const isAdded = addedId === product.id;
          return (
            <div
              key={product.id}
              className="bg-white border border-gray-200/80 rounded-2xl p-3 sm:p-3.5 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Image with top-left blue discount badge */}
                <Link
                  to={`/product/${product.id}`}
                  className="relative block w-full aspect-[4/3] rounded-xl bg-gray-50 overflow-hidden"
                >
                  <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    {product.discountPercent}% OFF
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = product.fallbackImage;
                    }}
                  />
                </Link>

                {/* Product title */}
                <Link to={`/product/${product.id}`} className="block mt-3">
                  <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-[var(--color-primary)] transition-colors">
                    {product.name}
                  </h3>
                </Link>

                {/* Star rating */}
                <div className="mt-1.5 flex items-center gap-1 text-xs">
                  <span className="text-amber-500" aria-hidden="true">★</span>
                  <span className="font-bold text-gray-800">{product.rating}</span>
                  <span className="text-gray-400">({product.reviewsCount})</span>
                </div>
              </div>

              {/* Price + Add to Cart */}
              <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-sm sm:text-base font-black text-[#0F294A] font-[var(--font-heading)] whitespace-nowrap">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-[11px] text-gray-400 line-through whitespace-nowrap">
                    {formatPrice(product.mrp)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(product)}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer ${
                    isAdded
                      ? 'bg-[#1545B3] text-white'
                      : 'bg-[var(--color-primary)] hover:bg-[#1548BE] text-white'
                  }`}
                >
                  {isAdded ? '✓ Added' : 'Add to Cart'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
