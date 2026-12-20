/*
 * OrdersPage.jsx — My Orders (/account/orders)
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCart } from '../../context/CartContext.jsx';
import { usePrescriptions } from '../../context/prescriptionStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import InvoiceDownloadAction from '../../components/account/InvoiceDownloadAction.jsx';
import OrderProgressSummary from '../../components/account/OrderProgressSummary.jsx';
import ordersBannerImg from '../../assets/images/account/orders-banner.svg';
import { downloadOrderDocument } from '../../utils/orderDocuments.js';
import {
  getOrderContactDetails,
  getOrderItemProgress,
  getOrderItemStatus,
  canReviewOrderItem,
  isOrderFullyDelivered,
} from '../../utils/orderFlow.js';

const ORDER_FILTERS = [
  { key: 'all', label: 'All Orders' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'processing', label: 'Processing' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'history', label: 'View History' },
];

function isHistoryOrder(order) {
  if (!order) return false;
  if (order.status === 'Completed') return true;
  if (!order.items?.length) return order.status === 'Delivered';
  return order.items.every((item) => ['Delivered', 'Completed'].includes(getOrderItemStatus(order, item)));
}

function getFilteredOrders(orders, filter) {
  if (filter === 'history') return orders.filter(isHistoryOrder);
  if (filter === 'delivered') return orders.filter(isOrderFullyDelivered);
  if (filter === 'processing') {
    return orders.filter((order) =>
      order.items?.some((item) => !['Delivered', 'Cancelled'].includes(getOrderItemStatus(order, item)))
    );
  }
  if (filter === 'cancelled') {
    return orders.filter((order) =>
      order.status === 'Cancelled' ||
      order.items?.some((item) => getOrderItemStatus(order, item) === 'Cancelled')
    );
  }
  return orders;
}

function getSortedOrders(orders, sort) {
  return [...orders].sort((a, b) => {
    const dateDifference = Date.parse(b.date) - Date.parse(a.date);
    if (sort === 'oldest') return -dateDifference;
    if (sort === 'price-high') return b.total - a.total || dateDifference;
    if (sort === 'price-low') return a.total - b.total || dateDifference;
    return dateDifference;
  });
}

function OrderItemCarousel({ items, activeIndex, onChange, formatPrice }) {
  const touchStartX = useRef(null);
  const itemCount = items.length;
  const visibleIndex = Math.min(activeIndex, Math.max(itemCount - 1, 0));
  const activeItem = items[visibleIndex];

  const move = (offset) => {
    onChange(Math.max(0, Math.min(visibleIndex + offset, itemCount - 1)));
  };

  const handleTouchEnd = (event) => {
    const endX = event.changedTouches[0]?.clientX;
    if (touchStartX.current === null || typeof endX !== 'number') return;

    const distance = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) >= 40) move(distance < 0 ? 1 : -1);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft' && visibleIndex > 0) {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'ArrowRight' && visibleIndex < itemCount - 1) {
      event.preventDefault();
      move(1);
    }
  };
  return (
    <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Ordered products"
        className="touch-pan-y"
        onTouchStart={(event) => {
          touchStartX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartX.current = null;
        }}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {activeItem ? (
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={itemCount > 1 ? `Product ${visibleIndex + 1} of ${itemCount}: ${activeItem.name}` : activeItem.name}
            aria-live="polite"
            className="flex min-h-[82px] items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4"
          >
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border border-blue-50 bg-[#F6F9FF] p-1.5">
              <img src={activeItem.image} alt="" className="max-h-full max-w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-bold leading-5 text-gray-800 sm:text-sm">{activeItem.name}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-[10px] text-gray-500">Qty {activeItem.qty} · {formatPrice(activeItem.price)} each</p>
              </div>
            </div>
            <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
              <p className="text-xs font-extrabold text-gray-900">{formatPrice(activeItem.price * activeItem.qty)}</p>
              {itemCount > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={visibleIndex === 0}
                    onClick={() => move(-1)}
                    aria-label="Previous product"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-blue-100 bg-white text-[var(--color-primary)] shadow-xs transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-gray-100 disabled:text-gray-300 disabled:shadow-none"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <span className="min-w-[34px] text-center text-[9px] font-bold tabular-nums text-gray-500">
                    {visibleIndex + 1} of {itemCount}
                  </span>
                  <button
                    type="button"
                    disabled={visibleIndex >= itemCount - 1}
                    onClick={() => move(1)}
                    aria-label="Next product"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-blue-100 bg-white text-[var(--color-primary)] shadow-xs transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-gray-100 disabled:text-gray-300 disabled:shadow-none"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[82px] items-center px-4 text-xs text-gray-500">
            Product details are unavailable.
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { account, removeOrderItem, submitProductReview } = useAccount();
  const { prescriptions, markItemRemoved } = usePrescriptions();
  const { formatPrice } = useCurrency();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const { orders } = account;
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('latest');
  const [documentNotice, setDocumentNotice] = useState('');
  const [activeItemIndexes, setActiveItemIndexes] = useState({});
  const [reviewTarget, setReviewTarget] = useState(null);
  const filteredOrders = getSortedOrders(getFilteredOrders(orders, activeFilter), sortOrder);

  const openReviewForOrder = (order) => {
    const eligibleItems = order.items?.filter((item) => canReviewOrderItem(order, item)) || [];
    const item = eligibleItems.find((entry) => !entry.review) || eligibleItems[0];
    if (!item) {
      setDocumentNotice('Reviews are available after an order item has been delivered.');
      return;
    }
    setReviewTarget({ order, itemId: item.id });
  };

  const handleOrderAgain = (order) => {
    if (!order.items?.length) return;
    order.items.forEach((item) => {
      addToCart({ id: item.id, name: item.name, price: item.price, image: item.image }, item.qty || 1);
    });
    setDocumentNotice(`${order.items.length === 1 ? 'Item' : 'Items'} from ${order.id} added to your cart. Opening checkout.`);
    navigate('/checkout');
  };

  const handleSubmitReview = (orderId, itemId, rating, comment) => {
    if (!submitProductReview(orderId, itemId, rating, comment)) {
      setDocumentNotice('Only delivered order items can be reviewed.');
      return;
    }
    setReviewTarget(null);
    setDocumentNotice('Thank you. Your review was saved.');
  };

  const handleRemoveRejectedItem = (order, item) => {
    removeOrderItem(order.id, item.id);
    markItemRemoved(item.id, account.profile.fullName);
    setDocumentNotice(`${item.name} was removed from ${order.id}; the unpaid total has been recalculated.`);
  };


  const handleDownloadInvoice = (order, item) => {
    if (!item || getOrderItemStatus(order, item) !== 'Delivered') return;
    try {
      const contactDetails = getOrderContactDetails(order, account);
      const invoiceItems = isOrderFullyDelivered(order) ? order.items : [item];
      downloadOrderDocument(order, {
        fullName: contactDetails.billingName,
        phone: contactDetails.billingPhone,
      }, invoiceItems);
      setDocumentNotice(
        isOrderFullyDelivered(order)
          ? `Invoice for ${order.id} downloaded.`
          : `Partial invoice for ${item.name} downloaded.`
      );
    } catch (error) {
      console.error('Could not generate the order invoice.', error);
      setDocumentNotice('The invoice could not be generated. Please try again.');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section
        className="relative h-[180px] overflow-hidden rounded-3xl border border-[#1A56DB]/35 bg-[#0C3C9C] shadow-sm sm:h-[190px]"
        aria-labelledby="orders-page-heading"
      >
        <img src={ordersBannerImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C]/98 via-[#1454C8]/88 to-[#1A56DB]/20" aria-hidden="true" />
        <div className="relative z-10 flex h-full items-center px-5 sm:px-8">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-50">
              <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </div>
            <h1 id="orders-page-heading" className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold text-white sm:text-[28px]">
              My Orders
            </h1>
            <p className="mt-1 max-w-xs text-xs text-blue-50 sm:text-sm">
              A clear view of every order, from checkout to arrival.
            </p>
          </div>
        </div>
      </section>

      {documentNotice && (
        <p role="status" aria-live="polite" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-900">
          {documentNotice}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-sm font-bold text-gray-800">No orders placed yet</p>
          <p className="mb-4 mt-1 text-xs text-gray-500">Browse medicines and healthcare products to place your first order.</p>
          <Link to="/medicines" className="inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-bold text-white">
            Browse Medicines
          </Link>
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="-mx-1 flex min-w-0 items-center gap-1 overflow-x-auto px-1" role="group" aria-label="Filter orders by status">
              {ORDER_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.key;
                const count = getFilteredOrders(orders, filter.key).length;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveFilter(filter.key);
                    }}
                    className={`inline-flex flex-shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-[11px] font-bold transition-colors sm:px-3 sm:text-xs ${
                      isActive
                        ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                        : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {filter.label}
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${isActive ? 'bg-blue-100 text-[var(--color-primary)]' : 'bg-gray-100 text-gray-500'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-shrink-0 items-center gap-2 text-xs font-semibold text-gray-500">
              <span>Sort by</span>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="min-w-[145px] rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700 outline-none focus:border-[var(--color-primary)]"
              >
                <option value="latest">Latest first</option>
                <option value="oldest">Oldest first</option>
                <option value="price-high">Total: high to low</option>
                <option value="price-low">Total: low to high</option>
              </select>
            </label>
          </section>

          {activeFilter === 'history' ? (
            filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[var(--color-primary)]" aria-hidden="true">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <p className="mt-3 text-sm font-bold text-gray-800">No completed orders yet</p>
                <p className="mt-1 text-xs text-gray-500">Delivered and completed orders will appear here.</p>
              </div>
            ) : (
              <section className="space-y-4" aria-label="Completed order history">
                <div className="relative overflow-hidden rounded-2xl border border-[#1A56DB]/30 bg-gradient-to-r from-[#0C3C9C] via-[#1550CC] to-[#1A56DB] p-5 text-white shadow-sm sm:p-6">
                  <span className="absolute -right-10 -top-12 h-36 w-36 rounded-full border-[18px] border-white/10" aria-hidden="true" />
                  <span className="absolute -bottom-14 right-24 h-32 w-32 rounded-full border border-white/10" aria-hidden="true" />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Order history</p>
                      <h2 className="mt-1 font-[var(--font-heading)] text-lg font-extrabold sm:text-xl">Your completed orders</h2>
                      <p className="mt-1 text-xs text-blue-50">Review delivered products or order them again in one click.</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {filteredOrders.length} completed {filteredOrders.length === 1 ? 'order' : 'orders'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredOrders.map((order) => {
                    const allReviewed = order.items?.length > 0 && order.items.every((item) => item.review);
                    return (
                      <article key={order.id} className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 bg-gradient-to-r from-[#EAF3FF] via-[#F4F8FF] to-white px-4 py-3 sm:px-5">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-xs" aria-hidden="true">
                              <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </span>
                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400">Order reference</p>
                              <p className="font-[var(--font-heading)] text-sm font-extrabold text-[#0C2D7F]">#{order.id}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">{order.status === 'Completed' ? 'Completed' : 'Delivered'}</span>
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#0C2D7F]">{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(170px,auto)] lg:items-center">
                          <div className="min-w-0 space-y-3">
                            <div className="space-y-2">
                              {order.items?.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-[#F9FBFF] p-2.5">
                                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-blue-50 bg-white p-1">
                                    <img src={item.image} alt="" className="max-h-full max-w-full object-contain" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-xs font-bold leading-5 text-gray-800">{item.name}</p>
                                    <p className="mt-0.5 text-[10px] text-gray-500">Qty {item.qty} · {formatPrice(item.price)}</p>
                                    {item.review && (
                                      <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                        <svg className="h-3 w-3 fill-amber-400 text-amber-400" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" /></svg>
                                        Reviewed · {item.review.rating}/5
                                      </p>
                                    )}
                                  </div>
                                  <p className="flex-shrink-0 text-xs font-extrabold tabular-nums text-gray-900">{formatPrice(item.price * item.qty)}</p>
                                </div>
                              ))}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                              <span className="inline-flex items-center gap-1.5">
                                <svg className="h-3.5 w-3.5 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
                                </svg>
                                Placed {order.date}
                              </span>
                              {(order.actualDeliveryDate || order.status === 'Delivered') && (
                                <span>Delivered {order.actualDeliveryDate || 'successfully'}</span>
                              )}
                              {order.vendorName && <span className="font-semibold text-gray-600">{order.vendorName}</span>}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 lg:min-w-[170px]">
                            <button
                              type="button"
                              onClick={() => handleOrderAgain(order)}
                              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--color-primary-600)]"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6zM3 6h18M16 10a4 4 0 01-8 0" />
                              </svg>
                              Order Now
                            </button>
                            <button
                              type="button"
                              onClick={() => openReviewForOrder(order)}
                              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-[var(--color-primary)] transition-colors hover:bg-blue-50"
                            >
                              <svg className="h-4 w-4" fill={allReviewed ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
                              </svg>
                              {allReviewed ? 'Reviewed · Edit Review' : 'Write a Review'}
                            </button>
                            <Link
                              to={`/orders/${encodeURIComponent(order.id)}`}
                              className="text-center text-[11px] font-bold text-gray-500 transition-colors hover:text-[var(--color-primary)] hover:underline"
                            >
                              View order details
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <p className="text-sm font-bold text-gray-800">
                No {ORDER_FILTERS.find((filter) => filter.key === activeFilter)?.label.toLowerCase()} yet
              </p>
              <p className="mt-1 text-xs text-gray-500">Orders in this category will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const activeIndex = Math.min(activeItemIndexes[order.id] ?? 0, Math.max(order.items.length - 1, 0));
                const selectedItem = order.items[activeIndex];
                const selectedOrder = getOrderItemProgress(order, selectedItem);
                const invoiceAvailable = Boolean(selectedItem && getOrderItemStatus(order, selectedItem) === 'Delivered');
                return (
                  <article key={order.id} className="grid items-stretch gap-3 lg:grid-cols-[232px_minmax(0,1fr)]">
                    <aside className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1A56DB] via-[#174BBC] to-[#0C2D7F] p-4 text-white shadow-sm sm:p-5">
                        <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full border-[16px] border-white/10" aria-hidden="true" />
                        <div className="relative z-10">
                          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-blue-100">Order reference</p>
                          <h2 className="mt-1 whitespace-nowrap font-[var(--font-heading)] text-[13px] font-extrabold tracking-tight sm:text-sm">#{order.id}</h2>
                          <p className="mt-1 text-[10px] text-blue-100">Placed {order.date}</p>
                          <div className="mt-3 border-t border-white/20 pt-3">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-blue-100">Total Amount</p>
                            <p className="mt-1 font-[var(--font-heading)] text-2xl font-black">{formatPrice(order.total)}</p>
                          </div>
                          <div className="mt-6">
                            <InvoiceDownloadAction
                              available={invoiceAvailable}
                              onClick={() => handleDownloadInvoice(order, selectedItem)}
                              unavailableMessage="Available after this product has been delivered."
                              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-colors"
                              availableClassName="border-white bg-white text-[var(--color-primary)] hover:bg-blue-50"
                              disabledClassName="cursor-not-allowed border-white/35 bg-white/25 text-blue-50/75"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0-4-4m4 4V4" />
                              </svg>
                              Download Invoice
                            </InvoiceDownloadAction>
                          </div>
                        </div>
                    </aside>

                    <div className="min-w-0 space-y-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5 lg:p-6">
                        <OrderProgressSummary order={selectedOrder} itemId={selectedItem?.id} />

                        <section aria-labelledby={`items-heading-${order.id}`}>
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <h3 id={`items-heading-${order.id}`} className="font-[var(--font-heading)] text-sm font-extrabold text-gray-900">
                                Items in Your Order
                              </h3>
                              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-800">
                                {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                              </span>
                            </div>
                            <Link
                              to={`/orders/${encodeURIComponent(order.id)}${selectedItem ? `?item=${encodeURIComponent(selectedItem.id)}` : ''}`}
                              className="inline-flex min-h-8 flex-shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-[10px] font-bold text-white shadow-xs transition-colors hover:bg-[var(--color-primary-600)]"
                            >
                              View Details
                              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
                              </svg>
                            </Link>
                          </div>
                          <OrderItemCarousel
                            items={order.items}
                            activeIndex={activeIndex}
                            onChange={(index) => setActiveItemIndexes((current) => ({ ...current, [order.id]: index }))}
                            formatPrice={formatPrice}
                          />
                          {selectedItem?.prescriptionRequired && (() => {
                            const prescription = prescriptions.find((record) => record.orderGroupId === order.id && record.productId === selectedItem.id);
                            if (!prescription) return null;
                            return <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-3 text-xs"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold text-amber-900">Prescription · {prescription.status}</p><Link to="/account/prescriptions" className="font-bold text-[#1A56DB] hover:underline">Track review</Link></div>{prescription.remarks && <p className="mt-1 text-amber-900">Pharmacy remarks: {prescription.remarks}</p>}{prescription.status === 'Rejected' && order.paymentStatus !== 'Paid' && <button type="button" onClick={() => handleRemoveRejectedItem(order, selectedItem)} className="mt-2 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-[11px] font-bold text-rose-700">Remove rejected medicine</button>}</div>;
                          })()}
                        </section>
                        {selectedOrder.status === 'Cancelled' && (
                          <div className="rounded-xl border border-red-100 bg-red-50/80 px-3.5 py-3 text-xs text-red-800">
                            <p className="font-bold">Cancellation requested</p>
                            {selectedOrder.cancelReason && <p className="mt-1">Reason: {selectedOrder.cancelReason}</p>}
                            {selectedOrder.refundAmount > 0 && (
                              <p className="mt-1">
                                Refund due: {formatPrice(selectedOrder.refundAmount)} · {selectedOrder.refundStatus || 'Pending review'}
                              </p>
                            )}
                          </div>
                        )}

                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {reviewTarget && (
        <ReviewModal
          order={reviewTarget.order}
          initialItemId={reviewTarget.itemId}
          onClose={() => setReviewTarget(null)}
          onSubmit={handleSubmitReview}
        />
      )}
    </div>
  );
}

function ReviewModal({ order, initialItemId, onClose, onSubmit }) {
  const firstItem = order.items?.find((item) => item.id === initialItemId) || order.items?.[0];
  const [itemId, setItemId] = useState(firstItem?.id || '');
  const [rating, setRating] = useState(firstItem?.review?.rating || 5);
  const [comment, setComment] = useState(firstItem?.review?.comment || '');
  const [error, setError] = useState('');
  const selectedItem = order.items?.find((item) => item.id === itemId) || firstItem;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleItemChange = (nextId) => {
    const nextItem = order.items?.find((item) => item.id === nextId);
    setItemId(nextId);
    setRating(nextItem?.review?.rating || 5);
    setComment(nextItem?.review?.comment || '');
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedItem) return;
    if (!comment.trim()) {
      setError('Please write a short review before submitting.');
      return;
    }
    onSubmit(order.id, selectedItem.id, rating, comment.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 bg-[var(--color-primary)] px-5 py-3 text-white">
          <div>
            <h2 id="review-modal-title" className="font-[var(--font-heading)] text-sm font-extrabold">Write a Review</h2>
            <p className="text-[10px] text-blue-100">Order #{order.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {order.items?.length > 1 && (
            <label className="block text-xs font-bold text-gray-700">
              Choose product
              <select
                value={itemId}
                onChange={(event) => handleItemChange(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-[var(--color-primary)]"
              >
                {order.items.map((item, index) => (
                  <option key={item.id} value={item.id}>
                    Item {index + 1}: {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {selectedItem && (
            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-[#F6F9FF] p-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-blue-50 bg-white p-1">
                <img src={selectedItem.image} alt="" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-xs font-bold leading-5 text-gray-800">{selectedItem.name}</p>
                <p className="mt-0.5 text-[10px] text-gray-500">Qty {selectedItem.qty} · {selectedItem.id}</p>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-gray-700">Your rating</p>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  aria-pressed={rating >= star}
                  className="rounded-md p-0.5 transition-transform hover:scale-110"
                >
                  <svg
                    className={`h-6 w-6 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-300'}`}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
                  </svg>
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-gray-600">{rating} / 5</span>
            </div>
          </div>

          <label className="block text-xs font-bold text-gray-700">
            Your review
            <textarea
              rows="3"
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                if (error) setError('');
              }}
              placeholder="Share your experience with this product..."
              className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-600 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--color-primary-600)]"
            >
              Submit Review
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
