import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OrderReviewModal from '../../components/account/OrderReviewModal.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { REVIEW_REWARD_POINTS } from '../../utils/rewardsStore.js';
import { canReviewOrderItem, getOrderItemStatus } from '../../utils/orderFlow.js';

function isHistoryOrder(order) {
  if (!order) return false;
  if (order.status === 'Completed') return true;
  if (!order.items?.length) return order.status === 'Delivered';
  return order.items.every((item) => ['Delivered', 'Completed'].includes(getOrderItemStatus(order, item)));
}

function sortOrders(orders, sort) {
  return [...orders].sort((first, second) => {
    const dateDifference = Date.parse(second.date) - Date.parse(first.date);
    if (sort === 'oldest') return -dateDifference;
    if (sort === 'price-high') return second.total - first.total || dateDifference;
    if (sort === 'price-low') return first.total - second.total || dateDifference;
    return dateDifference;
  });
}

export default function OrderHistoryPage() {
  const { account, submitProductReview } = useAccount();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const [sortOrder, setSortOrder] = useState('latest');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const completedOrders = useMemo(
    () => sortOrders(account.orders.filter(isHistoryOrder), sortOrder),
    [account.orders, sortOrder]
  );

  const handleOrderAgain = (order) => {
    if (!order.items?.length) return;
    order.items.forEach((item) => {
      addToCart({ id: item.id, name: item.name, price: item.price, image: item.image }, item.qty || 1);
    });
    setNotice(`${order.items.length === 1 ? 'Item' : 'Items'} from ${order.id} added to your cart. Opening checkout.`);
    navigate('/checkout');
  };

  const openReviewForOrder = (order) => {
    const eligibleItems = order.items?.filter((item) => canReviewOrderItem(order, item)) || [];
    const item = eligibleItems.find((entry) => !entry.review) || eligibleItems[0];
    if (!item) {
      setNotice('Reviews are available after an order item has been delivered.');
      return;
    }
    setReviewTarget({ order, itemId: item.id });
  };

  const handleSubmitReview = (orderId, itemId, rating, comment) => {
    const existingReview = reviewTarget.order.items?.find((item) => item.id === itemId)?.review;
    if (!submitProductReview(orderId, itemId, rating, comment)) {
      setNotice('Only delivered order items can be reviewed.');
      return;
    }
    setReviewTarget(null);
    setNotice(existingReview
      ? 'Your review was updated.'
      : `Your review was saved and ${REVIEW_REWARD_POINTS} ePoints were added to your rewards.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="relative isolate overflow-hidden rounded-3xl border border-[#1A56DB]/30 bg-gradient-to-r from-[#0C3C9C] via-[#1550CC] to-[#1A56DB] p-5 text-white shadow-sm sm:p-6">
        <span className="absolute -right-10 -top-12 h-36 w-36 rounded-full border-[18px] border-white/10" aria-hidden="true" />
        <span className="absolute -bottom-14 right-24 h-32 w-32 rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative z-10 min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Order history</p>
          <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">Your completed orders</h1>
          <p className="mt-1 text-xs text-blue-50">Review delivered products or order them again in one click.</p>
        </div>
      </header>

      {notice && <p role="status" aria-live="polite" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-900">{notice}</p>}

      {completedOrders.length > 0 && (
        <section className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <p className="text-xs font-bold text-gray-700">{completedOrders.length} completed {completedOrders.length === 1 ? 'order' : 'orders'}</p>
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
      )}

      {completedOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[var(--color-primary)]" aria-hidden="true">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <h2 className="mt-3 text-sm font-bold text-gray-800">No completed orders yet</h2>
          <p className="mt-1 text-xs text-gray-500">Delivered and completed orders will appear here.</p>
          <Link to="/account/orders" className="mt-4 inline-flex text-xs font-bold text-[var(--color-primary)] hover:underline">Return to My Orders</Link>
        </div>
      ) : (
        <section className="space-y-4" aria-label="Completed order history">
          {completedOrders.map((order) => {
            const allReviewed = order.items?.length > 0 && order.items.every((item) => item.review);
            return (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 bg-gradient-to-r from-[#EAF3FF] via-[#F4F8FF] to-white px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-xs" aria-hidden="true">
                      <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400">Order reference</p>
                      <p className="font-[var(--font-heading)] text-sm font-extrabold text-[#0C2D7F]">#{order.id}</p>
                    </div>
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
                      {(order.actualDeliveryDate || order.status === 'Delivered') && <span>Delivered on {order.actualDeliveryDate || 'successfully'}</span>}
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
                      {allReviewed ? (
                        'Reviewed · Edit Review'
                      ) : (
                        <span className="flex flex-col leading-tight">
                          <span>Write a Review</span>
                          <span className="mt-0.5 text-[9px] font-semibold opacity-80">(Earn {REVIEW_REWARD_POINTS} ePoints)</span>
                        </span>
                      )}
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
        </section>
      )}

      {reviewTarget && (
        <OrderReviewModal
          order={reviewTarget.order}
          initialItemId={reviewTarget.itemId}
          onClose={() => setReviewTarget(null)}
          onSubmit={handleSubmitReview}
        />
      )}
    </div>
  );
}