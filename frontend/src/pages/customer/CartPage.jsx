/*
 * CartPage.jsx — Shopping Cart (/cart)
 * Displays added items with quantity adjustment, removal, and Checkout button.
 */
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart } = useCart();
  const { formatPrice } = useCurrency();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-[var(--color-gray-900)] mb-2 font-[var(--font-heading)]">
          Shopping Cart
        </h1>
        <p className="text-[var(--color-gray-500)] mb-6">
          Your cart is currently empty. Browse genuine medicines and wellness essentials to add items.
        </p>
        <Link
          to="/medicines"
          className="inline-flex items-center px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
        >
          Browse Medicines
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-gray-50)] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-[var(--font-heading)] mb-6">
          Shopping Cart ({cartItems.reduce((s, i) => s + i.quantity, 0)})
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 shadow-xs divide-y divide-gray-100 p-5">
            {cartItems.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center flex-shrink-0">
                  <img
                    src={item.image || FALLBACK_IMG}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK_IMG;
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.id}`}
                    className="text-sm font-bold text-gray-900 hover:text-[var(--color-primary)] truncate block"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">{formatPrice(item.price)} each</p>
                </div>
                <div className="inline-flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-gray-900">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="text-xs font-semibold text-red-600 hover:underline cursor-pointer ml-2"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 shadow-xs p-5">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
              <span>Subtotal</span>
              <span className="text-lg font-extrabold text-gray-900">{formatPrice(subtotal)}</span>
            </div>
            <Link
              to="/checkout"
              className="w-full py-3 px-5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
