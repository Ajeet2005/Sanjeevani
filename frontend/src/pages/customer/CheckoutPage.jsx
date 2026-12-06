/*
 * CheckoutPage.jsx — Order Review & Checkout (/checkout)
 * Supports direct "Buy Now" item state from ProductDetailPage as well as Cart checkout.
 * Includes:
 * - Delivery Address (Nepal cities/streets)
 * - Order Items summary with quantity stepper
 * - Invoice & Contact Info with inline Edit/Save
 * - Apply Promo Code (SANJEEVANI10, KHALTI10, HEALTH50)
 * - Standard Rs. 150 Delivery Fee, Total, and "All taxes included"
 * - Khalti "Proceed to Pay" button (static until backend payment integration)
 */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import { useAuth } from '../../context/authStore.js';

const STANDARD_DELIVERY_FEE = 150;

const PROMO_CODES = {
  SANJEEVANI10: { type: 'percent', value: 10, label: '10% off subtotal' },
  KHALTI10: { type: 'percent', value: 10, label: '10% Khalti partner discount' },
  HEALTH50: { type: 'flat', value: 50, label: 'Rs. 50 instant discount' },
};

const NEPAL_CITIES = [
  'Kathmandu',
  'Lalitpur',
  'Bhaktapur',
  'Pokhara',
  'Chitwan',
  'Biratnagar',
  'Butwal',
  'Birgunj',
];

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';

export default function CheckoutPage() {
  const location = useLocation();
  const { cartItems, updateQuantity } = useCart();
  const { formatPrice } = useCurrency();
  const { user } = useAuth();

  const initialBuyNow = location.state?.buyNowItem || null;
  const [buyNowItem, setBuyNowItem] = useState(initialBuyNow);

  const items = buyNowItem ? [buyNowItem] : cartItems;

  // Delivery Address state (static saved view by default with Edit toggle)
  const [editingAddress, setEditingAddress] = useState(false);
  const [address, setAddress] = useState({
    fullName: user?.name || 'Aarav Sharma',
    phone: '+977 9841000000',
    city: 'Kathmandu',
    street: 'Baneshwor, Ward 10, Near Everest Bank',
    note: '',
  });

  // Invoice & Contact Info state with inline Edit toggle
  const [editingContact, setEditingContact] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    name: user?.name || 'Aarav Sharma',
    phone: '+977 9841000000',
    email: user?.identifier?.includes('@') ? user.identifier : 'customer@sanjeevani.com.np',
  });

  // Promo code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  const handleQtyChange = (itemId, nextQty) => {
    const safeQty = Math.max(1, Math.min(20, nextQty));
    if (buyNowItem && buyNowItem.id === itemId) {
      setBuyNowItem((prev) => ({ ...prev, quantity: safeQty }));
    } else {
      updateQuantity(itemId, safeQty);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Please enter a promo code.');
      return;
    }
    const matched = PROMO_CODES[code];
    if (!matched) {
      setPromoError('Invalid promo code. Try SANJEEVANI10 or KHALTI10.');
      return;
    }
    setAppliedPromo({ code, ...matched });
    setPromoError('');
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const discountAmount = appliedPromo
    ? appliedPromo.type === 'percent'
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, appliedPromo.value)
    : 0;
  const deliveryFee = items.length > 0 ? STANDARD_DELIVERY_FEE : 0;
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  if (items.length === 0) {
    return (
      <div className="bg-[var(--color-gray-50)] min-h-screen py-14 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-xs p-8 sm:p-10 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Your Checkout is Empty
          </h1>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            Select a medicine or wellness product and click Buy Now or add items to your cart to proceed.
          </p>
          <Link
            to="/medicines"
            className="inline-flex items-center px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
          >
            Browse Medicines
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-gray-50)] min-h-screen py-6 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-2" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-[var(--color-primary)]">Home</Link>
            <span>›</span>
            <span className="text-gray-800 font-semibold">Checkout</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Review &amp; Checkout
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Confirm your delivery details, invoice contact, and order summary before payment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ─── Left Column: Delivery Address & Order Items ─── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Delivery Address Card (Static saved view with top-right Edit toggle) */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingAddress((prev) => !prev)}
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {editingAddress ? 'Save' : 'Edit'}
                </button>
              </div>

              {editingAddress ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="chk-addr-name" className="block text-xs font-semibold text-gray-700 mb-1">
                        Recipient Full Name
                      </label>
                      <input
                        id="chk-addr-name"
                        type="text"
                        value={address.fullName}
                        onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="chk-addr-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        id="chk-addr-phone"
                        type="tel"
                        value={address.phone}
                        onChange={(e) => setAddress((p) => ({ ...p, phone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="chk-addr-city" className="block text-xs font-semibold text-gray-700 mb-1">
                        City / District
                      </label>
                      <select
                        id="chk-addr-city"
                        value={address.city}
                        onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      >
                        {NEPAL_CITIES.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="chk-addr-street" className="block text-xs font-semibold text-gray-700 mb-1">
                        Street / Ward / Landmark
                      </label>
                      <input
                        id="chk-addr-street"
                        type="text"
                        value={address.street}
                        onChange={(e) => setAddress((p) => ({ ...p, street: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <label htmlFor="chk-addr-note" className="block text-xs font-semibold text-gray-700 mb-1">
                      Delivery Instructions (Optional)
                    </label>
                    <input
                      id="chk-addr-note"
                      type="text"
                      value={address.note}
                      onChange={(e) => setAddress((p) => ({ ...p, note: e.target.value }))}
                      placeholder="E.g., Call on arrival, leave with reception"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5 text-xs sm:text-sm text-gray-600">
                  <p className="font-bold text-gray-900">
                    {address.fullName} <span className="font-normal text-gray-500 ml-1">· {address.phone}</span>
                  </p>
                  <p>
                    {address.street}, {address.city}
                  </p>
                  {address.note && (
                    <p className="text-xs text-gray-500 italic">Note: {address.note}</p>
                  )}
                </div>
              )}
            </section>

            {/* Payment Method Card (Khalti only) */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)] mb-3.5">
                Payment Method
              </h2>
              <div className="flex items-center justify-between p-3.5 rounded-xl border-2 border-[var(--color-primary)] bg-blue-50/40">
                <div className="flex items-center gap-3">
                  <div className="px-2.5 py-1 rounded-md bg-[#5C2D91] text-white text-xs font-extrabold tracking-tight">
                    Khalti
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900">
                      Khalti Digital Wallet
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Pay securely via Khalti wallet or linked bank
                    </p>
                  </div>
                </div>
                <span className="w-5 h-5 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              </div>
            </section>

            {/* Order Items Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)] mb-4">
                Order Items ({items.reduce((s, i) => s + Number(i.quantity || 1), 0)})
              </h2>

              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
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
                      <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {item.brand || 'Sanjeevani Partner'} {item.unit ? `· ${item.unit}` : ''}
                      </p>
                      <p className="text-xs font-bold text-[var(--color-primary)] mt-1">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <div className="inline-flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, Number(item.quantity || 1) - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-gray-900 select-none">
                          {item.quantity || 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, Number(item.quantity || 1) + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50 font-bold text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-gray-900">
                        {formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ─── Right Column: Invoice & Contact, Promo Code, Totals, Proceed to Pay ─── */}
          <div className="lg:col-span-5 space-y-5">
            {/* Invoice and Contact Info Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Invoice &amp; Contact Info
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingContact((prev) => !prev)}
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {editingContact ? 'Save' : 'Edit'}
                </button>
              </div>

              {editingContact ? (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="chk-inv-name" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Billing / Invoice Name
                    </label>
                    <input
                      id="chk-inv-name"
                      type="text"
                      value={contactInfo.name}
                      onChange={(e) => setContactInfo((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-inv-phone" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Contact Number
                    </label>
                    <input
                      id="chk-inv-phone"
                      type="tel"
                      value={contactInfo.phone}
                      onChange={(e) => setContactInfo((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-inv-email" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Invoice Email
                    </label>
                    <input
                      id="chk-inv-email"
                      type="email"
                      value={contactInfo.email}
                      onChange={(e) => setContactInfo((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-xs text-gray-600">
                  <p className="font-bold text-gray-900 text-sm">{contactInfo.name}</p>
                  <p>{contactInfo.phone}</p>
                  <p>{contactInfo.email}</p>
                </div>
              )}
            </section>

            {/* Apply Promo Code + Receipt-Style Order Summary Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
              {/* Coupon Card Matching Reference */}
              <div className="relative rounded-2xl border-2 border-dashed border-blue-300 bg-gradient-to-br from-blue-50/80 via-sky-50/40 to-white p-4 sm:p-5">
                {/* Scissors icon on top-right dashed border */}
                <span
                  aria-hidden="true"
                  className="absolute -top-3.5 right-4 bg-white px-1.5 text-[var(--color-primary)]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="6" cy="6" r="3" strokeWidth={2} />
                    <circle cx="6" cy="18" r="3" strokeWidth={2} />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12" />
                  </svg>
                </span>

                {/* Tag Icon + Title + Subtitle */}
                <div className="flex items-center gap-3 mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center shadow-xs -rotate-12 flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)] leading-tight">
                      Apply Promo Code
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Grab the best deals!
                    </p>
                  </div>
                </div>

                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    placeholder="ENTER CODE (E.G. SANJEEVANI10)"
                    aria-label="Promo code"
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-blue-200/80 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:border-[var(--color-primary)] focus:outline-none uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer flex-shrink-0"
                  >
                    Apply
                  </button>
                </form>

                {promoError && (
                  <p className="text-[11px] text-red-600 font-medium mt-2" role="alert">
                    {promoError}
                  </p>
                )}

                {appliedPromo && (
                  <div className="mt-2.5 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-800">
                    <span>
                      <strong>{appliedPromo.code}</strong> applied ({appliedPromo.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                      }}
                      className="font-bold text-emerald-700 hover:underline cursor-pointer ml-2"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Printed Receipt / Bill Breakdown */}
              <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5 relative overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">
                  <span>Sanjeevani Pharmacy Bill</span>
                  <span>NPR / Tax Incl.</span>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold font-mono tabular-nums text-gray-900">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600">
                      <span>Promo Discount ({appliedPromo.code})</span>
                      <span className="font-bold font-mono tabular-nums">
                        − {formatPrice(discountAmount)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-gray-600">
                    <span>Delivery Fee (Standard)</span>
                    <span className="font-semibold font-mono tabular-nums text-gray-900">
                      {formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                {/* Perforated Receipt Cut Line with Side Notches */}
                <div className="relative my-4 flex items-center" aria-hidden="true">
                  <span className="-ml-7 w-4 h-4 rounded-full bg-white border border-gray-200 flex-shrink-0" />
                  <div className="w-full border-t-2 border-dashed border-gray-300" />
                  <span className="-mr-7 w-4 h-4 rounded-full bg-white border border-gray-200 flex-shrink-0" />
                </div>

                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
                      Total
                    </span>
                    <p className="text-[11px] text-gray-500">All taxes included</p>
                  </div>
                  <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-gray-900">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* Proceed to Pay */}
              <button
                type="button"
                className="w-full mt-5 py-3.5 px-6 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center cursor-pointer"
              >
                Proceed to Pay
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
