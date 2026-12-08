/*
 * OrdersPage.jsx — My Orders (/account/orders)
 * - Soft blue banner with parcel + checkmark visual (matching Image 6)
 * - Collapsed cards show Order ID, status pill, date, total, product thumbnails, and View Details
 * - Expanding reveals 4-step tracking (Order Placed -> Confirmed -> Out for Delivery -> Delivered),
 *   Khalti payment details, Cancel Order (when eligible), Write Review, and Download Invoice modal.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import OrderInvoiceModal from '../../components/account/OrderInvoiceModal.jsx';

const STATUS_BADGE = {
  Processing: 'bg-amber-50 text-amber-800 border-amber-200',
  'In Transit': 'bg-blue-50 text-[var(--color-primary)] border-blue-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const ORDER_STEPS = [
  { key: 'Processing', label: 'Order Placed' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'In Transit', label: 'Out for Delivery' },
  { key: 'Delivered', label: 'Delivered' },
];

function getStepIndex(status) {
  if (status === 'Processing') return 0;
  if (status === 'Confirmed') return 1;
  if (status === 'In Transit') return 2;
  if (status === 'Delivered') return 3;
  return -1;
}

export default function OrdersPage() {
  const { account, cancelOrder, submitProductReview } = useAccount();
  const { formatPrice } = useCurrency();
  const { orders, profile } = account;

  const [expandedId, setExpandedId] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTarget || !comment.trim()) return;
    submitProductReview(reviewTarget.orderId, reviewTarget.itemId, rating, comment.trim());
    setReviewTarget(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="space-y-6">
      {/* ─── My Orders Banner (Matching Image 6) ─── */}
      <section className="relative rounded-3xl border border-blue-100/90 shadow-xs overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#E6F1FE] to-[#D6E8FD] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="max-w-lg relative z-10">
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-gray-900 font-[var(--font-heading)] tracking-tight">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
            Track medicine purchases, view Khalti payment receipts, and review delivered items.
          </p>
        </div>

        {/* Right Parcel + Checkmark Visual */}
        <div className="relative z-10 flex items-center gap-4 self-end sm:self-center">
          <div className="relative w-24 h-20 rounded-2xl bg-amber-100/90 border border-amber-200/80 shadow-sm flex items-center justify-center">
            <svg className="w-11 h-11 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center shadow-md border-2 border-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </span>
          </div>
        </div>
      </section>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm font-bold text-gray-800">No orders placed yet</p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Browse genuine OTC and prescription medicines to place your first order.
          </p>
          <Link
            to="/medicines"
            className="inline-flex px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold"
          >
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedId === order.id;
            const canCancel = order.status === 'Processing' || order.status === 'Confirmed';
            const stepIndex = getStepIndex(order.status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 transition-shadow hover:shadow-md"
              >
                {/* Collapsed Header Row (Matching Image 6) */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm sm:text-base font-extrabold text-gray-900 font-mono">
                        #{order.id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Placed on {order.date} · via Sanjeevani
                    </p>
                  </div>

                  <p className="text-base sm:text-lg font-black text-gray-900 font-[var(--font-heading)]">
                    {formatPrice(order.total)}
                  </p>
                </div>

                {/* Thumbnail Strip + View Details Pill */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center flex-shrink-0"
                        title={item.name}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain rounded"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    className="px-4 py-2 rounded-full border border-blue-200 bg-white hover:bg-blue-50 text-xs font-bold text-[var(--color-primary)] transition-colors cursor-pointer"
                  >
                    {isExpanded ? 'Hide Details' : 'View Details'}
                  </button>
                </div>

                {/* Expanded Section: 4-Step Tracker, Item Breakdown, Payment, Cancel & Download Invoice */}
                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-gray-100 space-y-5">
                    {order.status !== 'Cancelled' && (
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-3">
                          Order Progress
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {ORDER_STEPS.map((step, idx) => {
                            const reached = stepIndex >= idx;
                            return (
                              <div key={step.key} className="space-y-1.5">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    reached ? 'bg-[var(--color-primary)]' : 'bg-gray-200'
                                  }`}
                                />
                                <p
                                  className={`text-[11px] font-bold flex items-center gap-1 ${
                                    reached ? 'text-[var(--color-primary)]' : 'text-gray-400'
                                  }`}
                                >
                                  {reached && <span>✓</span>}
                                  <span>{step.label}</span>
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Detailed Items + Write Review */}
                    <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-gray-50/50 px-4">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <Link
                              to={`/product/${item.id}`}
                              className="text-xs sm:text-sm font-bold text-gray-900 hover:text-[var(--color-primary)]"
                            >
                              {item.name}
                            </Link>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Qty: {item.qty} × {formatPrice(item.price)} ={' '}
                              <strong className="text-gray-800">{formatPrice(item.price * item.qty)}</strong>
                            </p>
                          </div>

                          {order.status === 'Delivered' && (
                            <div>
                              {item.review ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                  ★ {item.review.rating}/5 Reviewed
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReviewTarget({ orderId: order.id, itemId: item.id, name: item.name })
                                  }
                                  className="px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-[11px] font-bold text-[var(--color-primary)] hover:bg-blue-50 cursor-pointer"
                                >
                                  Write Review
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Payment, Address, Cancel & Download Invoice */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-blue-50/40 border border-blue-100 rounded-2xl p-4 text-xs">
                      <div className="space-y-1">
                        <p className="text-gray-700">
                          <strong className="text-gray-900">Delivery To:</strong> {order.deliveryAddress}
                        </p>
                        <p className="text-gray-700">
                          <strong className="text-gray-900">Payment:</strong> {order.paymentMethod} ({order.transactionId})
                        </p>
                        <p className="text-gray-700">
                          <strong className="text-gray-900">Summary:</strong> Subtotal {formatPrice(order.subtotal)} + Delivery {formatPrice(order.deliveryFee)} ={' '}
                          <strong className="text-gray-900">{formatPrice(order.total)}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold shadow-xs cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          <span>Download Invoice</span>
                        </button>

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => cancelOrder(order.id)}
                            className="px-4 py-2 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Handwritten-Style Pharmacy Invoice Modal */}
      <OrderInvoiceModal
        order={invoiceOrder}
        customer={profile}
        onClose={() => setInvoiceOrder(null)}
      />

      {/* Product Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Review Product"
        >
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
              Review Purchased Product
            </h2>
            <p className="text-xs text-gray-500">{reviewTarget.name}</p>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-xl cursor-pointer ${
                      star <= rating ? 'text-amber-500' : 'text-gray-300'
                    }`}
                    aria-label={`${star} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ord-rev-text" className="block text-xs font-semibold text-gray-700 mb-1">
                Your Review
              </label>
              <textarea
                id="ord-rev-text"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with packaging and delivery..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:border-[var(--color-primary)] focus:outline-none"
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
