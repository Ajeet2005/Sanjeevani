import { Link } from 'react-router-dom';
import { ORDER_PROGRESS_STEPS, getOrderProgressIndex, getTimelineEvent } from '../../utils/orderFlow.js';

export default function OrderProgressSummary({ order, itemId, backTo = '/account/orders' }) {
  const progressIndex = getOrderProgressIndex(order);
  const progressPercent = Math.min(100, (progressIndex / (ORDER_PROGRESS_STEPS.length - 1)) * 100);
  const isCancelled = order.status === 'Cancelled';
  const timelinePath = `/orders/${encodeURIComponent(order.id)}/timeline${itemId ? `?item=${encodeURIComponent(itemId)}` : ''}`;

  return (
    <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs" aria-label={`Order progress: ${order.status}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 bg-gradient-to-r from-[#F5F8FF] via-white to-[#EEF4FF] px-4 py-3.5 sm:px-5">
        <div>
          <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-gray-900">Order Progress</h3>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to={timelinePath}
            state={{ returnTo: backTo }}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--color-primary)] hover:underline sm:text-[11px]"
          >
            View Full Timeline
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5 sm:py-5">
        <div
          role="group"
          aria-label={`${order.status} order progress`}
          className="relative grid grid-cols-4"
        >
          <div className="absolute left-[12.5%] right-[12.5%] top-3 h-1 rounded-full bg-[#E8EEF9]" aria-hidden="true" />
          <div
            className="absolute left-[12.5%] top-3 h-1 rounded-full bg-gradient-to-r from-[#1A56DB] to-[#5C84E5] transition-[width] duration-700 ease-out motion-reduce:transition-none"
            style={{ width: `${progressPercent * 0.75}%` }}
            aria-hidden="true"
          />
          {ORDER_PROGRESS_STEPS.map((step, index) => {
            const reached = progressIndex >= index;
            const isCurrent = index === progressIndex && order.status !== 'Delivered' && !isCancelled;
            const event = getTimelineEvent(order, step.eventKey);
            return (
              <div key={step.key} className="relative z-10 flex min-w-0 flex-col items-center text-center">
                <span className="relative flex h-7 w-7 items-center justify-center">
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full bg-blue-300/50 motion-safe:animate-ping motion-reduce:animate-none" aria-hidden="true" />
                  )}
                  <span className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-black shadow-xs transition-colors duration-300 motion-reduce:transition-none ${
                    reached
                      ? 'border-[var(--color-primary)] bg-gradient-to-br from-[#3170EB] to-[#1748BD] text-white'
                      : 'border-gray-300 bg-white text-gray-400'
                  }`}>
                    {reached ? (
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="m5 12 4 4L19 6" />
                      </svg>
                    ) : index + 1}
                  </span>
                </span>
                <span className={`mt-2 max-w-full truncate text-[9px] font-bold sm:text-xs ${reached ? 'text-gray-800' : 'text-gray-400'}`}>
                  {step.label}
                </span>
                <span className="mt-1 min-h-3 text-[8px] text-gray-500 sm:text-[9px]">
                  {event && reached ? event.date : isCurrent ? 'In progress' : '\u00a0'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {isCancelled && (
        <p className="mx-4 mb-4 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700 sm:mx-5">
          This order has been cancelled.
        </p>
      )}
    </section>
  );
}
