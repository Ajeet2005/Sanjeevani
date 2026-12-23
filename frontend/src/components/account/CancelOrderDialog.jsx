import { useState } from 'react';
import { motion } from 'motion/react';
import { canCancelOrder, CANCELLATION_REASONS, getOrderItemStatus } from '../../utils/orderFlow.js';
import { MOTION_EASE } from '../motion/motionConfig.js';

export default function CancelOrderDialog({ order, items = [], onClose, onConfirm }) {
  const eligibleItems = items.filter((item) => canCancelOrder(order, item));
  const eligibleItemIds = new Set(eligibleItems.map((item) => item.id));
  const [selectedItemIds, setSelectedItemIds] = useState(() => (
    eligibleItems.length === 1 ? [eligibleItems[0].id] : []
  ));
  const [reason, setReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const isOtherReason = reason === 'Other';
  const selectedEligibleItemIds = selectedItemIds.filter((itemId) => eligibleItemIds.has(itemId));
  const canSubmit = selectedEligibleItemIds.length > 0 && reason && (!isOtherReason || otherReason.trim());

  const handleItemToggle = (itemId) => {
    if (!eligibleItemIds.has(itemId)) return;
    const nextItemIds = selectedItemIds.includes(itemId)
      ? selectedItemIds.filter((id) => id !== itemId)
      : [...selectedItemIds, itemId];
    setSelectedItemIds(nextItemIds);
    if (nextItemIds.length === 0) {
      setReason('');
      setOtherReason('');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    onConfirm(isOtherReason ? `Other: ${otherReason.trim()}` : reason, selectedEligibleItemIds);
  };

  if (!order) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: MOTION_EASE }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: MOTION_EASE }}
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v3.75m0 3h.008v.008H12v-.008zm9-3.758a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <div>
            <h2 id="cancel-order-heading" className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">
              Cancel order items?
            </h2>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Select one or more eligible items from order <span className="font-semibold text-gray-700">{order.id}</span>. Choose a reason after selecting.
            </p>
          </div>
        </div>

        <fieldset className="mt-5 space-y-2">
          <legend className="mb-2 text-xs font-bold text-gray-800">Select items to cancel</legend>
          {items.map((item) => {
            const isEligible = eligibleItemIds.has(item.id);
            const isSelected = isEligible && selectedItemIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                  isEligible
                    ? `cursor-pointer ${isSelected ? 'border-blue-300 bg-blue-50/70' : 'border-gray-100 hover:border-blue-200'}`
                    : 'cursor-not-allowed border-gray-100 bg-gray-50/80'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={!isEligible}
                  onChange={() => handleItemToggle(item.id)}
                  className="mt-0.5 accent-[var(--color-primary)] disabled:cursor-not-allowed"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-4 text-gray-800">{item.name}</span>
                  <span className="mt-1 block text-[10px] text-gray-500">
                    Qty {item.qty} · {getOrderItemStatus(order, item)}
                    {!isEligible && <span className="font-semibold text-gray-400"> · Not eligible for cancellation</span>}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>

        {eligibleItems.length === 0 && (
          <p role="status" className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-900">
            No items in this order are currently eligible for cancellation.
          </p>
        )}

        {selectedEligibleItemIds.length > 0 && (
          <>
            <fieldset className="mt-5 space-y-2">
              <legend className="mb-2 text-xs font-bold text-gray-800">Why are you cancelling?</legend>
              {CANCELLATION_REASONS.map((option) => (
                <label key={option} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-100 px-3 py-2.5 text-xs text-gray-700 hover:border-blue-200">
                  <input
                    type="radio"
                    name="cancel-reason"
                    value={option}
                    checked={reason === option}
                    onChange={(event) => setReason(event.target.value)}
                    className="accent-[var(--color-primary)]"
                  />
                  {option}
                </label>
              ))}
            </fieldset>

            {isOtherReason && (
              <label className="mt-3 block text-xs font-semibold text-gray-700">
                Tell us more
                <textarea
                  value={otherReason}
                  onChange={(event) => setOtherReason(event.target.value)}
                  required
                  rows={3}
                  className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal outline-none focus:border-[var(--color-primary)]"
                  placeholder="Share your reason"
                />
              </label>
            )}

            <p className="mt-3 rounded-xl bg-blue-50 px-3 py-2.5 text-[11px] leading-5 text-blue-900">
              If payment was completed, refunds for selected items will be reviewed manually. This demo does not initiate a Khalti refund.
            </p>
          </>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50">
            Keep Order
          </button>
          <button type="submit" disabled={!canSubmit} className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
            Confirm Cancellation
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
