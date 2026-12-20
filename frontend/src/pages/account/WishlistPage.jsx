/*
 * WishlistPage.jsx — My Wishlist (/account/wishlist)
 * Displays saved favourite products with Add to Cart, Remove, and clean empty state.
 */
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import ShareLinkMenu from '../../components/common/ShareLinkMenu.jsx';
import { buildWishlistSharePath } from '../../utils/engagementStore.js';
import wishlistBannerImg from '../../assets/images/account/wishlist-banner.svg';

export default function WishlistPage() {
  const { account, removeFromWishlist } = useAccount();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { wishlist } = account;

  const isRental = (item) => item.wishlistType === 'rental';

  return (
    <div className="space-y-5">
      <section className="relative h-[180px] overflow-hidden rounded-3xl border border-[#1A56DB]/35 shadow-sm bg-[#0C3C9C]">
        <img
          src={wishlistBannerImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C]/98 via-[#1454C8]/88 to-[#1A56DB]/30" aria-hidden="true" />
        <div className="relative z-10 h-full flex items-center justify-between gap-4 px-5 sm:px-8">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-50">
              <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
              {wishlist.length} {wishlist.length === 1 ? 'saved item' : 'saved items'}
            </div>
            <h1 className="mt-2 text-2xl sm:text-[28px] font-extrabold text-white font-[var(--font-heading)]">
              My Wishlist
            </h1>
            <p className="mt-1 max-w-xs text-xs sm:text-sm text-blue-50">
              Products and wellness essentials you saved for quick reordering.
            </p>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2">
            {wishlist.length > 0 && (
              <ShareLinkMenu url={buildWishlistSharePath(wishlist)} title="My Sanjeevani Wishlist" label="Share list" className="hidden sm:block" />
            )}
            <Link
              to="/medicines"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[var(--color-primary-600)] transition-colors"
            >
              <span className="hidden sm:inline">Browse products</span>
              <span className="sm:hidden">Browse</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {wishlist.length > 0 && (
        <div className="-mt-2 flex justify-end">
          <ShareLinkMenu url={buildWishlistSharePath(wishlist)} title="My Sanjeevani Wishlist" label="Share list" />
        </div>
      )}

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm font-bold text-gray-800">Your wishlist is empty</p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Tap the heart on a product or rental equipment item to save it here.
          </p>
          <Link
            to="/medicines"
            className="inline-flex px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold"
          >
            Explore Medicines
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-blue-100/80 shadow-xs p-3.5 flex flex-col justify-between transition-shadow hover:shadow-md"
            >
              <div>
                <Link
                  to={isRental(item) ? '/equipment' : `/product/${item.id}`}
                  className="relative w-full h-32 sm:h-36 rounded-xl bg-gradient-to-br from-[#F5F9FF] to-[#EAF2FF] border border-blue-50 flex items-center justify-center p-3 overflow-hidden mb-3"
                >
                  <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                  <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-blue-50 text-[var(--color-primary)] shadow-xs flex items-center justify-center" aria-hidden="true">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                  </span>
                </Link>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                  {isRental(item) ? 'Medical equipment rental' : item.brand}
                </p>
                <Link
                  to={isRental(item) ? '/equipment' : `/product/${item.id}`}
                  className="text-sm font-bold text-gray-900 hover:text-[var(--color-primary)] line-clamp-2 mt-0.5 block"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-gray-400 mt-0.5">
                  {isRental(item) ? (
                    <>Refundable deposit: {formatPrice(item.refundableDeposit)}</>
                  ) : item.unit}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-nowrap">
                <div className="min-w-0 flex items-baseline gap-1.5">
                  <span className="text-sm sm:text-base font-black text-gray-900 whitespace-nowrap">
                    {formatPrice(isRental(item) ? item.ratePerDay : item.price)}
                    {isRental(item) && <span className="text-[10px] font-semibold text-gray-500"> / day</span>}
                  </span>
                  {!isRental(item) && item.mrp > item.price && (
                    <span className="hidden sm:inline text-[11px] text-gray-400 line-through whitespace-nowrap">
                      {formatPrice(item.mrp)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-nowrap flex-shrink-0">
                  {isRental(item) ? (
                    <Link
                      to="/equipment"
                      className="px-2.5 py-2 rounded-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-[11px] sm:text-xs font-bold whitespace-nowrap"
                    >
                      Select Dates
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      aria-label={`Add ${item.name} to cart`}
                      className="px-2.5 py-2 rounded-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer flex items-center gap-1"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Add to Cart
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.id)}
                    aria-label={`Remove ${item.name} from wishlist`}
                    title="Remove from wishlist"
                    className="w-8 h-8 rounded-lg border border-red-100 bg-white text-red-600 hover:bg-red-50 hover:border-red-200 flex items-center justify-center cursor-pointer flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.75 6.75h16.5m-14.25 0 .75 13.5h10.5l.75-13.5M9.75 6.75V4.5h4.5v2.25m-3 3.75v6m3-6v6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
