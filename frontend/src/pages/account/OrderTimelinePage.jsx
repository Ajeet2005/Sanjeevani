/*
 * OrderTimelinePage.jsx — Full delivery timeline (/orders/:orderId/timeline)
 */
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import timelineBannerImg from '../../assets/images/account/order-timeline-banner.svg';
import {
  getOrderDeliveryDate,
  getOrderItemProgress,
  getOrderTimelineIndex,
  getTimelineEvent,
  ORDER_TIMELINE_STEPS,
} from '../../utils/orderFlow.js';

export default function OrderTimelinePage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { account } = useAccount();
  const order = account.orders.find((item) => item.id === orderId);
  const selectedItem = order?.items.find((item) => item.id === searchParams.get('item')) || order?.items[0];
  const timelineOrder = selectedItem ? getOrderItemProgress(order, selectedItem) : order;

  if (!order) {
    return (
      <section className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <h1 className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Order not found</h1>
        <Link to="/account/orders" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">
          Back to My Orders
        </Link>
      </section>
    );
  }

  const returnTo = location.state?.returnTo ||
    `/orders/${encodeURIComponent(order.id)}${selectedItem ? `?item=${encodeURIComponent(selectedItem.id)}` : ''}`;
  const deliveryDate = getOrderDeliveryDate(timelineOrder);
  const currentIndex = getOrderTimelineIndex(timelineOrder);

  return (
    <div className="space-y-4 sm:space-y-5">
      <Link to={returnTo} className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-primary)] hover:underline">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m15 18-6-6 6-6M9 12h12" />
        </svg>
        Back to order
      </Link>

      <section className="relative min-h-[180px] overflow-hidden rounded-3xl border border-[#D5E2FB] bg-[#E8F0FF] shadow-sm sm:min-h-[195px]" aria-labelledby="timeline-heading">
        <img src={timelineBannerImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F5F8FF]/98 via-[#F1F5FF]/88 to-[#EEF3FF]/12" aria-hidden="true" />
        <div className="relative z-10 flex min-h-[180px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:min-h-[195px] sm:px-8">
          <div className="min-w-0">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">Delivery updates</p>
            <h1 id="timeline-heading" className="mt-1 font-[var(--font-heading)] text-xl font-extrabold text-[#0C2D7F] sm:text-2xl">Full Order Timeline</h1>
            <p className="mt-1 whitespace-nowrap text-[11px] font-semibold text-gray-600">{order.id}</p>
            {selectedItem && <p className="mt-0.5 line-clamp-1 text-[10px] font-medium text-gray-600">{selectedItem.name}</p>}
            <div className="mt-3 inline-flex items-center gap-2.5 rounded-xl border border-white/80 bg-white/85 px-3 py-2 shadow-xs backdrop-blur-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF1FF] text-[var(--color-primary)]" aria-hidden="true">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7.5 3.75v3m9-3v3m-12 3h15m-15-3h15a1.5 1.5 0 011.5 1.5v10.5A1.5 1.5 0 0119.5 21h-15A1.5 1.5 0 013 19.5V7.5A1.5 1.5 0 014.5 6h15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="m8 15 2.25 2.25L16 11.5" />
                </svg>
              </span>
              <span>
                <span className="block text-[9px] font-extrabold uppercase tracking-wider text-gray-500">{deliveryDate.label}</span>
                <span className="mt-0.5 block text-[11px] font-extrabold text-gray-900">{deliveryDate.value}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:p-6" aria-labelledby="timeline-events-heading">
        <div className="mb-5">
          <div>
            <h2 id="timeline-events-heading" className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">Delivery Timeline</h2>
            <p className="mt-1 text-[11px] text-gray-500">Order {order.id} · Placed {order.date}{selectedItem ? ` · ${selectedItem.name}` : ''}</p>
          </div>
        </div>

        <ol className="space-y-0">
          {ORDER_TIMELINE_STEPS.map((step, index) => {
            const event = getTimelineEvent(timelineOrder, step.key);
            const isComplete = index <= currentIndex;
            const isCurrent = index === currentIndex && timelineOrder.status !== 'Delivered' && timelineOrder.status !== 'Cancelled';
            const isLast = index === ORDER_TIMELINE_STEPS.length - 1;
            return (
              <li key={step.key} className="relative flex gap-3 sm:gap-4">
                {!isLast && (
                  <span className={`absolute left-[13px] top-8 h-[calc(100%-8px)] w-0.5 ${isComplete ? 'bg-[var(--color-primary)]' : 'bg-gray-200'}`} aria-hidden="true" />
                )}
                <span className={`relative z-10 mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-black ${
                  isComplete
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-gray-200 bg-white text-gray-400'
                }`}>
                    {isComplete ? '✓' : index + 1}
                </span>
                <div className={`mb-5 min-w-0 flex-1 rounded-xl border px-3.5 py-3 sm:px-4 ${
                  isCurrent ? 'border-blue-200 bg-blue-50/60' : 'border-gray-100 bg-white'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <h3 className={`text-xs font-extrabold sm:text-sm ${isComplete || isCurrent ? 'text-gray-900' : 'text-gray-500'}`}>
                      {step.label}
                      {isCurrent && <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-[var(--color-primary)]">Current</span>}
                    </h3>
                    <span className="text-[10px] font-semibold text-gray-500">
                      {event ? `${event.date} · ${event.time}` : 'Date and time: Awaiting update'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-5 text-gray-600">
                    {event?.description || 'No update has been recorded for this step yet.'}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
