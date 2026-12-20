/*
 * SpotlightProductFeature.jsx — Premium Sponsored Product Ads (3 cards)
 *
 * Three distinct promoted products in the same warm cream ad tone.
 * Each card keeps the amber Add to Cart color in both idle and added states.
 */

import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import { MEDICINES } from '../../data/medicines.js';

const AD_PRODUCTS = MEDICINES.slice(0, 3);

export default function SpotlightProductFeature() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [addedIds, setAddedIds] = useState({});

  const handleAddToCart = (product) => {
    const ok = addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      brand: product.brand,
      unit: product.unit,
    });
    if (!ok) return;
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(
      () => setAddedIds((prev) => ({ ...prev, [product.id]: false })),
      2200
    );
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
            In the Spotlight
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {AD_PRODUCTS.map((product) => {
            const added = Boolean(addedIds[product.id]);
            return (
              <article
                key={product.id}
                className="bg-white rounded-2xl border border-amber-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="relative h-44 bg-[#FBF6F0] flex items-center justify-center p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-contain transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#EAB308] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-gray-950 shadow-xs">
                    Sponsored
                  </span>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {product.brand}
                  </span>
                  <h3 className="mt-1 text-sm sm:text-base font-extrabold font-[var(--font-heading)] text-gray-900 line-clamp-2 leading-snug">
                    {product.name}
                  </h3>

                  <div className="flex items-center gap-1.5 mt-2 text-amber-500 text-xs font-bold">
                    <span>★</span>
                    <span className="text-gray-800">{product.rating}</span>
                    <span className="text-gray-400 font-normal">
                      ({product.reviewsCount})
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-500 line-clamp-2">
                    {product.unit}
                  </p>

                  <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-sm sm:text-base font-extrabold text-gray-900">
                      {formatPrice(product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="px-3 py-2 rounded-full font-bold text-xs shadow-md transition-all duration-200 flex items-center justify-center gap-1.5 active:scale-95 bg-[#EAB308] hover:bg-[#CA8A04] text-gray-950 shadow-amber-200"
                    >
                      {added ? (
                        <>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2.5}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                            />
                          </svg>
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
