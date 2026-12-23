/*
 * ProductCard.jsx — Reusable medicine/product card
 * Full-image card matching Featured Offers layout.
 */
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import WishlistHeartButton from './WishlistHeartButton.jsx';
import { MOTION_EASE, MOTION_SPRING } from '../motion/motionConfig.js';

export default function ProductCard({ product, className = '', onAddToCart, onToggleWishlist }) {
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { t } = useTranslation();
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const success = onAddToCart ? onAddToCart(product) !== false : addToCart(product);
    if (!success) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const rx = product.prescriptionRequired ?? product.requiresPrescription;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: MOTION_EASE }}
      className={`bg-white border border-gray-200/80 rounded-2xl p-3 sm:p-3.5 shadow-2xs hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between group relative select-none ${className || 'w-[240px] sm:w-[260px] flex-shrink-0'}`}
    >
      <div>
        <Link
          to={`/product/${product.id}`}
          className="relative block w-full aspect-[4/3] rounded-xl bg-gray-50 overflow-hidden"
        >
          {product.discountPercent > 0 && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              {product.discountPercent}% {t('actions.off')}
            </span>
          )}
          <WishlistHeartButton
            product={product}
            onToggle={onToggleWishlist ? (next) => onToggleWishlist(product, next) : undefined}
            className="absolute right-2.5 top-2.5 z-10 h-7 w-7"
          />
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';
            }}
          />
        </Link>

        <Link to={`/product/${product.id}`} className="block mt-3">
          <h3 className="text-sm font-bold text-gray-900 line-clamp-2 min-h-[2.5rem] leading-snug group-hover:text-[var(--color-primary)] transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-xs flex-wrap">
          <span className="text-amber-500" aria-hidden="true">★</span>
          <span className="font-bold text-gray-800">{product.rating}</span>
          <span className="text-gray-400">({product.reviewsCount})</span>
          {rx && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
              <span>℞</span>
              <span>{t('actions.rxOnly')}</span>
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="text-sm sm:text-base font-black text-[#0F294A] font-[var(--font-heading)] whitespace-nowrap">
            {formatPrice(product.price)}
          </span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-[11px] text-gray-400 line-through whitespace-nowrap">
              {formatPrice(product.mrp)}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleAdd}
          whileTap={{ scale: 0.94 }}
          transition={MOTION_SPRING}
          className={`px-3 py-1.5 text-[11px] font-bold rounded-lg shadow-xs transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${added
              ? 'bg-[#1545B3] text-white'
              : 'bg-[var(--color-primary)] hover:bg-[#1548BE] text-white'
            }`}
        >
          {added ? (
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
        </motion.button>
      </div>
    </motion.div>
  );
}
