/*
 * WishlistPage.jsx — My Wishlist (/account/wishlist)
 * Displays saved favourite products with Add to Cart, Remove, and clean empty state.
 */
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';

export default function WishlistPage() {
  const { account, removeFromWishlist } = useAccount();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const { wishlist } = account;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          My Wishlist ({wishlist.length})
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Products and wellness essentials you saved for quick reordering.
        </p>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm font-bold text-gray-800">Your wishlist is empty</p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Tap the heart icon on any medicine or supplement to save it here.
          </p>
          <Link
            to="/medicines"
            className="inline-flex px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold"
          >
            Explore Medicines
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex flex-col justify-between"
            >
              <div>
                <Link
                  to={`/product/${item.id}`}
                  className="w-full h-36 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center p-3 overflow-hidden mb-3"
                >
                  <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                </Link>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  {item.brand}
                </p>
                <Link
                  to={`/product/${item.id}`}
                  className="text-sm font-bold text-gray-900 hover:text-[var(--color-primary)] line-clamp-2 mt-0.5 block"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-gray-400 mt-0.5">{item.unit}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-base font-black text-gray-900">{formatPrice(item.price)}</span>
                  {item.mrp > item.price && (
                    <span className="text-xs text-gray-400 line-through ml-1.5">
                      {formatPrice(item.mrp)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => addToCart(item)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold cursor-pointer"
                  >
                    Add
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
