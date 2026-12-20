/*
 * SpotlightProductFeature.jsx — Single Featured Product Spotlight Ad
 *
 * Shows one promoted product at a time. Use the previous/next buttons to
 * switch to another promoted product.
 */

import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import { MEDICINES } from '../../data/medicines.js';

const AD_PRODUCTS = MEDICINES.slice(0, 3);

export default function SpotlightProductFeature() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [index, setIndex] = useState(0);
  const [added, setAdded] = useState(false);

  const product = AD_PRODUCTS[index];

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + AD_PRODUCTS.length) % AD_PRODUCTS.length);
    setAdded(false);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % AD_PRODUCTS.length);
    setAdded(false);
  };

  const handleAddToCart = () => {
    const ok = addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      brand: product.brand,
      unit: product.unit,
    });
    if (!ok) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <section
      className="w-full bg-[#fff9e6] border-y border-[#f1e7c7] py-6"
      aria-label="Featured Product Spotlight"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex items-center mb-4">
          <span className="border border-gray-400 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white shadow-2xs">
            Ad
          </span>
          <h2 className="ml-3 text-xl sm:text-2xl font-extrabold font-[var(--font-heading)] text-gray-900">
            Featured Product Spotlight
          </h2>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={goPrev}
            className="flex-shrink-0 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label="Previous ad"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex-1 bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-4 sm:p-6">
              <div className="relative flex items-center justify-center">
                <div className="w-full max-w-[360px] aspect-square rounded-2xl overflow-hidden bg-[#FBF6F0] flex items-center justify-center p-3 shadow-2xs border border-amber-50">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain rounded-xl transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#FEE2E2] text-[#991B1B] mb-3 w-fit">
                  Sponsored
                </span>

                <h3 className="text-xl sm:text-2xl font-extrabold font-[var(--font-heading)] text-gray-900 leading-tight">
                  {product.name}
                </h3>

                <div className="flex items-center gap-2 mt-2.5 mb-3">
                  <div className="flex items-center text-amber-500" aria-label={`Rating: ${product.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{product.rating}</span>
                  <span className="text-sm text-gray-500">({product.reviewsCount} reviews)</span>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-5">
                  {product.brand} · {product.unit}
                </p>

                <div className="max-w-sm">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full py-3.5 px-6 rounded-full font-bold text-sm shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-98 bg-[#EAB308] hover:bg-[#CA8A04] text-gray-950 shadow-amber-200"
                  >
                    {added ? (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <span>Add to Cart — {formatPrice(product.price)}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={goNext}
            className="flex-shrink-0 w-11 h-11 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center text-gray-700 hover:text-blue-600 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label="Next ad"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
