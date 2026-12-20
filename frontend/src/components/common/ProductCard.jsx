/*
 * ProductCard.jsx — Reusable medicine/product card
 * Clean isolated PNG-style medicine container with pure white background.
 * Enforces Rx validation badge and Khalti payment integration readiness.
 */
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import WishlistHeartButton from './WishlistHeartButton.jsx';

export default function ProductCard({ product, className = '', compact = false, imageClassName = '' }) {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { t } = useTranslation();
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!addToCart(product)) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className={`bg-white border border-gray-100 ${compact ? 'rounded-2xl p-3' : 'rounded-3xl p-4'} shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col ${compact ? '' : 'justify-between'} group relative select-none ${className || 'w-[240px] sm:w-[260px] flex-shrink-0'}`}>

      <div className="relative">
        <div className="absolute left-2 right-2 top-2 z-10 flex min-h-8 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            {product.discountPercent > 0 && (
              <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                {product.discountPercent}% {t('actions.off')}
              </span>
            )}
          </div>
          <WishlistHeartButton product={product} className="h-7 w-7" />
        </div>

        <Link
          to={`/product/${product.id}`}
          className={`w-full ${imageClassName || (compact ? 'h-40 sm:h-44 rounded-xl p-2' : 'h-36 rounded-2xl p-3')} bg-white border border-gray-50 flex items-center justify-center overflow-hidden my-1 shadow-inner group-hover:scale-105 transition-transform duration-300`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain filter drop-shadow-sm"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';
            }}
          />
        </Link>
      </div>

      {/* Product Details */}
      <div className={`flex flex-col ${compact ? 'mt-1 flex-1 justify-between' : 'flex-1 justify-between mt-2'}`}>
        <div>
          <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider block">
            {product.brand}
          </span>
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 mt-0.5 group-hover:text-[var(--color-primary)] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className={`text-[11px] text-gray-400 ${compact ? 'mt-0.5' : 'mt-1'}`}>
            {product.unit}
          </p>
        </div>

        <div className={`${compact ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-2 text-[11px]`}>
          <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md">
            <span>★</span>
            <span className="text-gray-800">{product.rating}</span>
            <span className="text-gray-400 font-normal">({product.reviewsCount})</span>
          </div>
          {(product.prescriptionRequired ?? product.requiresPrescription) && (
            <span
              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900"
              title="Prescription Required"
            >
              <span>℞</span>
              <span>{t('actions.rxOnly')}</span>
            </span>
          )}
        </div>

        {/* Price & Action button */}
        <div className={`${compact ? 'mt-2 pt-2' : 'mt-3 pt-3'} border-t border-gray-200 flex items-center justify-between gap-2 flex-nowrap`}>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-black text-gray-900 font-[var(--font-heading)] whitespace-nowrap">
                {formatPrice(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-[11px] text-gray-400 line-through whitespace-nowrap">
                  {formatPrice(product.mrp)}
                </span>
              )}
            </div>
          </div>

          <button
              onClick={handleAdd}
              className={`px-2.5 py-1.5 font-extrabold text-[10px] rounded-xl shadow-xs transition-all flex items-center gap-1 active:scale-95 whitespace-nowrap ${added ? 'bg-[#1545B3] text-white' : 'bg-[var(--color-primary)] text-white hover:bg-blue-700'}`}
            >
              {added ? <span aria-hidden="true">✓</span> : <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>}
              <span>{added ? 'Added' : t('actions.addToCart')}</span>
            </button>
        </div>
      </div>
    </div>
  );
}
