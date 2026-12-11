/*
 * OrdersPage.jsx — My Orders (/account/orders)
 */
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import CancelOrderDialog from '../../components/account/CancelOrderDialog.jsx';
import InvoiceDownloadAction from '../../components/account/InvoiceDownloadAction.jsx';
import OrderProgressSummary from '../../components/account/OrderProgressSummary.jsx';
import ordersBannerImg from '../../assets/images/account/orders-banner.svg';
import { downloadOrderDocument } from '../../utils/orderDocuments.js';
import {
  canCancelOrder,
  getOrderContactDetails,
  getOrderItemProgress,
  getOrderItemStatus,
  isOrderFullyDelivered,
} from '../../utils/orderFlow.js';

const ORDER_FILTERS = [
  { key: 'all', label: 'All Orders' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'processing', label: 'Processing' },
  { key: 'cancelled', label: 'Cancelled' },
];

function getFilteredOrders(orders, filter) {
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
  const { account, cancelOrder } = useAccount();
  const { formatPrice } = useCurrency();
  const { orders } = account;
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('latest');
  const [documentNotice, setDocumentNotice] = useState('');
  const [activeItemIndexes, setActiveItemIndexes] = useState({});
  const [selectedCancellationOrderId, setSelectedCancellationOrderId] = useState('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const filteredOrders = getSortedOrders(getFilteredOrders(orders, activeFilter), sortOrder);
  const selectedCancellationOrder = orders.find((order) => order.id === selectedCancellationOrderId);
  const selectedCancellableItems = selectedCancellationOrder?.items.filter(
    (item) => canCancelOrder(selectedCancellationOrder, item)
  ) || [];

  const handleConfirmCancellation = (reason, itemIds) => {
    if (!selectedCancellationOrder) return;
    const requestedIds = new Set(itemIds);
    const itemsToCancel = selectedCancellationOrder.items.filter(
      (item) => requestedIds.has(item.id) && canCancelOrder(selectedCancellationOrder, item)
    );
    if (itemsToCancel.length === 0) {
      setDocumentNotice('This order is no longer eligible for cancellation.');
      setCancelDialogOpen(false);
      setSelectedCancellationOrderId('');
      return;
    }

    itemsToCancel.forEach((item) => cancelOrder(selectedCancellationOrder.id, reason, item.id));
    setCancelDialogOpen(false);
    setSelectedCancellationOrderId('');
    setDocumentNotice(
      itemsToCancel.length === 1
        ? `Cancellation requested for ${itemsToCancel[0].name}.`
        : `Cancellation requested for ${itemsToCancel.length} items in order ${selectedCancellationOrder.id}.`
    );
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
        className="relative h-[180px] overflow-hidden rounded-3xl border border-[#D5E2FB] bg-[#E8F0FF] shadow-sm sm:h-[190px]"
        aria-labelledby="orders-page-heading"
      >
        <img src={ordersBannerImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F5F8FF]/95 via-[#F0F5FF]/82 to-[#EAF1FF]/8" aria-hidden="true" />
        <div className="relative z-10 flex h-full items-center px-5 sm:px-8">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </div>
            <h1 id="orders-page-heading" className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold text-[#0C2D7F] sm:text-[28px]">
              My Orders
            </h1>
            <p className="mt-1 max-w-xs text-xs text-gray-700 sm:text-sm">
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
                      setSelectedCancellationOrderId('');
                      setCancelDialogOpen(false);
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

          {filteredOrders.length === 0 ? (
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
                const cancellableItems = order.items.filter((item) => canCancelOrder(order, item));
                const isSelectedForCancellation = selectedCancellationOrderId === order.id;
                const canStartCancellation = orders.length === 1 || isSelectedForCancellation;
                return (
                  <article key={order.id} className="grid items-stretch gap-3 lg:grid-cols-[232px_minmax(0,1fr)]">
                    <aside className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1A56DB] via-[#174BBC] to-[#0C2D7F] p-4 text-white shadow-sm sm:p-5">
                        <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full border-[16px] border-white/10" aria-hidden="true" />
                        <div className="relative z-10">
                          {orders.length > 1 && cancellableItems.length > 0 && (
                            <label className={`mb-3 flex cursor-pointer items-start gap-2.5 rounded-xl border px-2.5 py-2 text-[10px] transition-colors ${
                              isSelectedForCancellation ? 'border-white/70 bg-white/20' : 'border-white/25 bg-white/10 hover:bg-white/15'
                            }`}>
                              <input
                                type="checkbox"
                                checked={isSelectedForCancellation}
                                onChange={() => setSelectedCancellationOrderId(isSelectedForCancellation ? '' : order.id)}
                                aria-label={`Select order ${order.id} for cancellation`}
                                className="mt-0.5 h-4 w-4 flex-shrink-0 accent-white"
                              />
                              <span>
                                <span className="block font-bold">Select this order</span>
                                <span className="mt-0.5 block text-[9px] text-blue-100">Choose items to cancel</span>
                              </span>
                            </label>
                          )}
                          {cancellableItems.length > 0 && canStartCancellation && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCancellationOrderId(order.id);
                                setCancelDialogOpen(true);
                              }}
                              className="mb-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/80 bg-white px-3 py-2 text-[10px] font-extrabold text-red-600 transition-colors hover:bg-red-50"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9l6 6m0-6-6 6m12-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Cancel Order
                            </button>
                          )}
                          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-blue-100">Order reference</p>
                          <h2 className="mt-1 whitespace-nowrap font-[var(--font-heading)] text-[13px] font-extrabold tracking-tight sm:text-sm">#{order.id}</h2>
                          <p className="mt-1 text-[10px] text-blue-100">Placed {order.date}</p>
                          <div className="mt-3 border-t border-white/20 pt-3">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-blue-100">Total Amount</p>
                            <p className="mt-1 font-[var(--font-heading)] text-2xl font-black">{formatPrice(order.total)}</p>
                          </div>
                          <div className="mt-4">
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

      {cancelDialogOpen && selectedCancellationOrder && selectedCancellableItems.length > 0 && (
        <CancelOrderDialog
          order={selectedCancellationOrder}
          items={selectedCancellationOrder.items}
          onClose={() => {
            setCancelDialogOpen(false);
            setSelectedCancellationOrderId('');
          }}
          onConfirm={handleConfirmCancellation}
        />
      )}

    </div>
  );
}
