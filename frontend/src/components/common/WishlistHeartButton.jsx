import { motion } from 'motion/react';
import { useAccount } from '../../context/accountStore.js';
import { MOTION_SPRING } from '../motion/motionConfig.js';

export default function WishlistHeartButton({ product, onToggle, className = '' }) {
  const { account, toggleWishlist } = useAccount();
  const isWishlisted = account.wishlist.some((item) => item.id === product.id);

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(product);
    onToggle?.(!isWishlisted);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.84 }}
      transition={MOTION_SPRING}
      aria-label={`${isWishlisted ? 'Remove' : 'Add'} ${product.name} ${isWishlisted ? 'from' : 'to'} wishlist`}
      aria-pressed={isWishlisted}
      title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`w-8 h-8 rounded-full border shadow-xs flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
        isWishlisted
          ? 'bg-red-50 border-red-100 text-red-500'
          : 'bg-white/95 border-blue-100 text-[var(--color-primary)] hover:bg-red-50 hover:border-red-100 hover:text-red-500'
      } ${className}`}
    >
      <motion.svg
        key={isWishlisted ? 'liked' : 'idle'}
        initial={isWishlisted ? { scale: 0.72 } : false}
        animate={{ scale: 1 }}
        transition={MOTION_SPRING}
        className={`w-4 h-4 ${isWishlisted ? 'fill-current' : 'fill-none hover:fill-current'}`}
        fill={isWishlisted ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.9}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </motion.svg>
    </motion.button>
  );
}
