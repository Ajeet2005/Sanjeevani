/* Shopping cart for products available to buy. Equipment rentals use their own flow. */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import { MEDICINES } from '../../data/medicines.js';
import { HERO_BANNERS } from '../../data/banners.js';
import ProductCard from '../../components/common/ProductCard.jsx';
import HealthArticles from '../../components/common/HealthArticles.jsx';

const FREE_DELIVERY_THRESHOLD = 1000;
const STANDARD_DELIVERY_FEE = 150;
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';

function CartPage() {
  const { cartItems, cartCount, updateQuantity, removeFromCart } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState(() => cartItems.map((item) => item.id));
  const [showAllCartItems, setShowAllCartItems] = useState(false);
  const [notice, setNotice] = useState('');
  const previousCartIds = useRef(new Set(cartItems.map((item) => item.id)));

  useEffect(() => {
    const nextIds = new Set(cartItems.map((item) => item.id));
    const newlyAddedIds = [...nextIds].filter((itemId) => !previousCartIds.current.has(itemId));
    if (newlyAddedIds.length) {
      setSelectedIds((current) => [...new Set([...current, ...newlyAddedIds])]);
    }
    previousCartIds.current = nextIds;
  }, [cartItems]);

  const selectedItems = cartItems.filter((item) => selectedIds.includes(item.id));
  const selectedCount = selectedItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const subtotal = selectedItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const delivery = selectedItems.length
    ? subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE
    : 0;
  const total = subtotal + delivery;
  const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const toggleItem = (itemId) => {
    setSelectedIds((current) => current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId]);
  };

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : cartItems.map((item) => item.id));
  };

  const removeItem = (item) => {
    removeFromCart(item.id);
    setSelectedIds((current) => current.filter((id) => id !== item.id));
    setNotice(`${item.name} removed from your cart.`);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const removeSelected = () => {
    const removedNames = selectedItems.map((item) => item.name);
    selectedItems.forEach((item) => removeFromCart(item.id));
    setSelectedIds((current) => current.filter((id) => !selectedIds.includes(id)));
    setNotice(`${removedNames.length} ${removedNames.length === 1 ? 'item' : 'items'} removed from your cart.`);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const recommendations = MEDICINES
    .filter((item) => !item.requiresPrescription && !cartItems.some((cartItem) => cartItem.id === item.id))
    .slice(0, 8);
  const visibleCartItems = showAllCartItems ? cartItems : cartItems.slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F6F9FE] pb-12">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-[#1A56DB]">Home</Link><span aria-hidden="true">/</span><span className="text-slate-800">Cart</span>
        </nav>

        <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-[#EAF3FF] shadow-sm" aria-label="Sanjeevani healthcare banner">
          <img src={HERO_BANNERS[2].image} alt={HERO_BANNERS[2].alt} className="block aspect-[4/1] min-h-[125px] w-full object-cover object-center sm:aspect-[5.5/1]" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#06275A]/75 via-[#06275A]/30 to-transparent px-4 pb-3 pt-12 sm:px-7 sm:pb-4">
            <p className="max-w-xl text-xs font-medium leading-5 text-white drop-shadow sm:text-sm">{HERO_BANNERS[2].subline}</p>
          </div>
        </section>

        <div className={cartItems.length ? 'mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_390px]' : 'mt-5'}>
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-label="Cart items">
            <div className="flex min-h-[58px] flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-6">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-slate-900">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} disabled={!cartItems.length} aria-label="Select all cart items" className="h-5 w-5 rounded border-slate-300 accent-[#1A56DB]" />
                <span>Select All <span className="font-medium text-slate-500">({cartCount} items)</span></span>
              </label>
              <div className="flex items-center gap-4">
                {selectedItems.length > 0 && (
                  <button type="button" onClick={removeSelected} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                    </svg>
                    Remove selected
                  </button>
                )}
                <Link to="/medicines" className="text-xs font-bold text-[#1A56DB] hover:underline sm:text-sm">Continue Shopping</Link>
              </div>
            </div>

            {cartItems.length === 0 ? (
              <div className="px-5 py-14 text-center sm:px-10">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#1A56DB]">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 19h.01M17 19h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                </div>
                <h1 className="font-[var(--font-heading)] text-xl font-extrabold text-slate-900">Your cart is waiting</h1>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Browse medicines and everyday wellness essentials from verified pharmacy partners.</p>
                <Link to="/medicines" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#1A56DB] px-5 text-sm font-bold text-white hover:bg-blue-700">Explore medicines</Link>
              </div>
            ) : (
              visibleCartItems.map((item) => (
                <article key={item.id} className={`relative grid grid-cols-[24px_72px_minmax(0,1fr)] gap-x-3 gap-y-3 border-b border-slate-100 px-4 py-4 last:border-0 sm:grid-cols-[24px_112px_minmax(170px,1fr)_100px_118px_88px_24px] sm:items-center sm:gap-x-4 sm:px-6 sm:py-5 ${selectedIds.includes(item.id) ? '' : 'bg-slate-50/70'}`}>
                  <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleItem(item.id)} aria-label={`Select ${item.name}`} className="mt-1 h-5 w-5 cursor-pointer rounded border-slate-300 accent-[#1A56DB] sm:mt-0" />
                  <div className="flex h-[72px] w-[72px] items-center justify-center rounded-xl bg-slate-50 p-2 sm:h-[96px] sm:w-[112px]"><img src={item.image || FALLBACK_IMG} alt={item.name} className="max-h-full max-w-full object-contain" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = FALLBACK_IMG; }} /></div>
                  <div className="min-w-0 self-center pr-7 sm:pr-0">
                    <p className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-400">{item.brand || item.manufacturer || 'Trusted pharmacy'}</p>
                    <Link to={`/product/${item.id}`} className="mt-0.5 block text-sm font-bold leading-5 text-slate-900 hover:text-[#1A56DB] sm:text-base">{item.name}</Link>
                    <p className="mt-1 text-xs text-slate-500">{item.category || item.unit || 'Healthcare essential'}{item.unit && item.category ? ` · ${item.unit}` : ''}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      {item.inStock === false || item.stock === 0 ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700"><span className="h-1.5 w-1.5 rounded-full bg-rose-600" />Out of Stock</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />In Stock</span>
                      )}
                      {(item.prescriptionRequired ?? item.requiresPrescription) && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                          <span>℞</span>
                          <span>Rx Required</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-bold text-slate-800 sm:hidden">{formatPrice(item.price)} / unit</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between pl-9 sm:col-span-1 sm:block sm:pl-0 sm:text-right"><span className="text-xs text-slate-500 sm:hidden">Unit price</span><div><p className="text-sm font-bold text-slate-900">{formatPrice(item.price)}</p>{item.mrp > item.price && <p className="text-xs text-slate-400 line-through">{formatPrice(item.mrp)}</p>}</div></div>
                  <div className="col-span-2 flex items-center justify-between pl-9 sm:col-span-1 sm:block sm:pl-0"><span className="text-xs text-slate-500 sm:hidden">Quantity</span><div className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white"><button type="button" onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} disabled={item.quantity <= 1} aria-label={`Decrease ${item.name} quantity`} className="h-9 w-8 rounded-l-lg text-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40">−</button><span aria-live="polite" className="min-w-7 text-center text-sm font-semibold">{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`} className="h-9 w-8 rounded-r-lg text-lg text-slate-600 hover:bg-slate-50">+</button></div></div>
                  <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pl-9 pt-2 sm:col-span-1 sm:block sm:border-0 sm:pl-0 sm:pt-0 sm:text-right"><span className="text-xs text-slate-500 sm:hidden">Item total</span><p className="text-sm font-extrabold text-slate-900">{formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}</p></div>
                  <button type="button" onClick={() => removeItem(item)} aria-label={`Remove ${item.name}`} title="Remove item" className="absolute right-4 top-4 p-1 text-slate-400 hover:text-red-600 sm:static sm:justify-self-end"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                </article>
              ))
            )}
            {cartItems.length > 2 && <div className="border-t border-slate-100 px-4 py-3 text-center sm:px-6"><button type="button" onClick={() => setShowAllCartItems((expanded) => !expanded)} aria-expanded={showAllCartItems} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-[#1A56DB] transition hover:bg-blue-50">{showAllCartItems ? 'Show fewer items' : `Show ${cartItems.length - 2} more items`}<svg viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${showAllCartItems ? 'rotate-180' : ''}`} fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M5.22 7.22a.75.75 0 0 1 1.06 0L10 10.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd"/></svg></button></div>}
            {notice && <p role="status" className="border-t border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800">{notice}</p>}
            {cartItems.length > 0 && selectedItems.length === 0 && <p role="status" className="border-t border-amber-100 bg-amber-50 px-5 py-3 text-sm text-amber-800">Select at least one item to see your order total and continue to checkout.</p>}
          </section>

          {cartItems.length > 0 && <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:sticky xl:top-5" aria-label="Order summary">
            <h2 className="flex items-center gap-2.5 font-[var(--font-heading)] text-lg font-extrabold text-slate-900"><svg viewBox="0 0 24 24" className="h-6 w-6 text-[#1A56DB]" fill="none" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" fill="currentColor"/><path d="M9 8h6M9 12h6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>Order Summary</h2>
            <div className="mt-5 space-y-3 border-b border-slate-100 pb-5 text-sm">
              <div className="flex justify-between gap-3 text-slate-600"><span>Subtotal ({selectedCount} items)</span><span className="font-semibold text-slate-900">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between gap-3 text-slate-600"><span>Delivery fee</span><span className={`font-semibold ${delivery === 0 && selectedItems.length ? 'text-[#1A56DB]' : 'text-slate-900'}`}>{selectedItems.length && delivery === 0 ? 'Free' : formatPrice(delivery)}</span></div>
            </div>
            <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4"><span className="text-base font-extrabold text-slate-900">Total</span><span className="font-[var(--font-heading)] text-2xl font-extrabold text-slate-900">{formatPrice(total)}</span></div>
            <p className="mt-1 text-right text-[11px] text-slate-400">NPR · taxes as applicable</p>
            <button type="button" disabled={!selectedItems.length} onClick={() => navigate('/checkout', { state: { cartItemIds: selectedItems.map((item) => item.id) } })} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1A56DB] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#1548BE] disabled:cursor-not-allowed disabled:bg-slate-300"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8H4v-8a2 2 0 0 1 2-2h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z"/></svg>Proceed to Checkout <span aria-hidden="true">→</span></button>
          </aside>}
        </div>

        {cartItems.length > 0 && <section className="mt-4 flex flex-col gap-3 rounded-xl border border-blue-100 bg-[#EEF4FF] px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6" aria-live="polite"><div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1A56DB]"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M3 5h11v11H3zM14 9h4l3 4v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg></span><div><p className="font-bold text-[#123D73]">{delivery === 0 && selectedItems.length ? 'Free delivery unlocked!' : 'Free delivery on orders above Rs. 1,000!'}</p><p className="text-xs text-blue-800">{!selectedItems.length ? 'Select items to see your delivery offer.' : delivery === 0 ? 'Your selected items qualify for free delivery.' : `Add ${formatPrice(remainingForFreeDelivery)} more in selected items to unlock free delivery.`}</p></div></div><div className="h-2 overflow-hidden rounded-full bg-blue-100 sm:w-40"><div className="h-full rounded-full bg-[#1A56DB] transition-all" style={{ width: `${Math.min(100, subtotal / FREE_DELIVERY_THRESHOLD * 100)}%` }} /></div></section>}

        {cartItems.length > 0 && <>
          <section className="mt-8" aria-labelledby="recommended-title">
            <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#1A56DB]">Thoughtful additions</p><h2 id="recommended-title" className="mt-1 font-[var(--font-heading)] text-xl font-extrabold text-slate-900 sm:text-2xl">You may also like</h2></div><Link to="/medicines" className="shrink-0 text-xs font-bold text-[#1A56DB] hover:underline sm:text-sm">View all <span aria-hidden="true">→</span></Link></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{recommendations.map((product) => <ProductCard key={product.id} product={product} className="!w-full !min-w-0" />)}</div>
          </section>
          <section className="relative isolate mt-8 flex aspect-[1608/608] w-full items-center overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-[#EAF3FF] via-white to-[#EAF3FF]">
            <img
              src="/images/showcase-medicines.jpg"
              alt="A pharmacist preparing a healthcare order in a pharmacy"
              loading="lazy"
              className="absolute inset-y-0 right-0 h-full w-[38%] object-contain object-right"
            />
            <div className="relative z-10 max-w-[65%] px-8 py-8">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#1A56DB]">More care, in one place</p>
              <h2 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-[#10234B]">Explore the Sanjeevani marketplace</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Discover everyday essentials from verified pharmacies across Nepal.</p>
              <Link to="/medicines" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1A56DB] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#1548BE]">Explore medicines <span aria-hidden="true">→</span></Link>
            </div>
          </section>
          <HealthArticles fullWidth />
        </>}
      </div>
    </div>
  );
}

export default CartPage;
