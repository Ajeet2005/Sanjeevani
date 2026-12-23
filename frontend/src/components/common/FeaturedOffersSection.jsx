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
  {
    id: 'featured-dolo-650',
    name: 'Dolo 650mg Paracetamol Tablets (15s)',
    brand: 'Micro Labs',
    discountPercent: 20,
    rating: 4.8,
    reviewsCount: 420,
    price: 45,
    mrp: 60,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod1,
  },
  {
    id: 'featured-vitamin-c',
    name: 'Vitamin C 500mg Effervescent Tablets (20s)',
    brand: 'HealthKart',
    discountPercent: 22,
    rating: 4.7,
    reviewsCount: 186,
    price: 320,
    mrp: 410,
    image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod2,
  },
  {
    id: 'featured-bandage-roll',
    name: 'Elastic Crepe Bandage 6 inch (2 pack)',
    brand: 'Sanjeevani Care',
    discountPercent: 15,
    rating: 4.6,
    reviewsCount: 74,
    price: 260,
    mrp: 305,
    image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=480&auto=format&fit=crop&q=80',
    fallbackImage: prod3,
  },
  {
    id: 'featured-glucometer-kit',
    name: 'Dr. Morepen Gluco One BG-03 Glucometer Kit',
    brand: 'Dr. Morepen',
    discountPercent: 28,
    rating: 4.9,
    reviewsCount: 256,
    price: 999,
    mrp: 1390,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=480&auto=format&fit=crop&q=80',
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
                  <h3 className="text-sm font-bold text-gray-900 line-clamp-2 min-h-[2.5rem] leading-snug group-hover:text-[var(--color-primary)] transition-colors">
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
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                    isAdded
                      ? 'bg-[#1545B3] text-white'
                      : 'bg-[var(--color-primary)] hover:bg-[#1548BE] text-white'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <span aria-hidden="true">✓</span>
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
