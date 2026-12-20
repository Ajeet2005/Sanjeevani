/*
 * SpotlightProductFeature.jsx — Big Featured Product Spotlight Ad
 *
 * Shows one promoted product at a time. Use the left/right swipe buttons to
 * switch to another promoted product with realistic details.
 */

import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import bottleImg from '../../assets/images/products/featured_pain_relief_bottle.png';
import amoxicillinImg from '../../assets/images/products/spotlight_amoxicillin_500mg.png';
import amlodipineImg from '../../assets/images/products/spotlight_amlodipine_5mg.png';

const AD_PRODUCTS = [
  {
    id: 'spotlight-pain-relief',
    name: 'Extra Strength Pain Relief Tablets',
    brand: 'Sanjeevani Essentials',
    rating: 4.8,
    reviewsCount: 1234,
    price: 450,
    image: bottleImg,
    bullets: [
      'Fast-acting relief for minor aches and pains',
      'Contains 500mg acetaminophen per tablet for effective pain management',
      'Versatile formula addresses headaches, muscle aches, backaches, arthritis pain, toothaches, and menstrual cramps',
      'Easy-to-swallow coated tablets for comfort',
    ],
  },
  {
    id: 'spotlight-amoxicillin',
    name: 'Amoxicillin 500mg Capsules',
    brand: 'Sanjeevani Pharmacy',
    rating: 4.7,
    reviewsCount: 862,
    price: 1950,
    image: amoxicillinImg,
    requiresPrescription: true,
    bullets: [
      '500mg capsules',
      'Bottle of 30 capsules',
      'Prescription required',
    ],
  },
  {
    id: 'spotlight-amlodipine',
    name: 'Amlodipine Besylate 5mg Tablets',
    brand: 'Sanjeevani Pharmacy',
    rating: 4.6,
    reviewsCount: 1894,
    price: 680,
    image: amlodipineImg,
    requiresPrescription: true,
    bullets: [
      '5mg tablets',
      'Bottle of 100 tablets',
      'Prescription required',
    ],
  },
];

export default function SpotlightProductFeature() {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const [index, setIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('100');
  const [added, setAdded] = useState(false);

  const product = AD_PRODUCTS[index];

  const sizePrices = {
    '50': product.price,
    '100': product.price + 150,
    '200': product.price + 380,
  };

  const currentPrice = sizePrices[selectedSize] || product.price;

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + AD_PRODUCTS.length) % AD_PRODUCTS.length);
    setSelectedSize('100');
    setAdded(false);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % AD_PRODUCTS.length);
    setSelectedSize('100');
    setAdded(false);
  };

  const handleAddToCart = () => {
    const ok = addToCart({
      id: `${product.id}-${selectedSize}`,
      name: `${product.name} (${selectedSize} units)`,
      price: currentPrice,
      image: product.image,
      brand: product.brand,
      unit: `${selectedSize} units`,
      requiresPrescription: product.requiresPrescription,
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

          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-center">
              <div className="relative flex items-center justify-center">
                <div className="w-full max-w-[420px] aspect-square rounded-2xl sm:rounded-3xl flex items-center justify-center p-2 sm:p-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className={`w-full h-full object-contain rounded-xl sm:rounded-2xl transition-transform duration-500 ${product.id === 'spotlight-pain-relief' ? 'scale-110 hover:scale-[1.15]' : 'hover:scale-105'}`}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#FEE2E2] text-[#991B1B] mb-3">
                    Best Seller
                  </span>
                  {product.requiresPrescription && (
                    <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 mb-3">
                      Prescription required
                    </span>
                  )}
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-[var(--font-heading)] text-gray-900 leading-tight">
                  {product.name}
                </h3>

                <div className="flex items-center gap-2 mt-2.5 mb-4">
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

                <ul className="space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                  {product.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-gray-400 font-bold mt-0.5">•</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mb-6 max-w-sm">
                  <label htmlFor="tablet-size-select" className="block text-xs font-bold text-gray-700 mb-1.5">
                    Select Size:
                  </label>
                  <div className="relative">
                    <select
                      id="tablet-size-select"
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium text-gray-800 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-colors"
                    >
                      <option value="50">50 units (Standard)</option>
                      <option value="100">{`100 units (+ ${formatPrice(150)})`}</option>
                      <option value="200">{`200 units (Value Pack + ${formatPrice(380)})`}</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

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
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>Add to Cart — {formatPrice(currentPrice)}</span>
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
