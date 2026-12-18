import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { formatRentalDate, getActiveRentalStatuses, getRentalHistoryStatuses } from '../../utils/rentalFlow.js';

const REQUEST_STATUSES = new Set(['Requested', 'Request received', 'Confirmed', 'Payment confirmed', 'Preparing']);

export default function RentalRequestsPage() {
  const { account, updateRental } = useAccount();
  const { formatPrice } = useCurrency();
  const [cancelRental, setCancelRental] = useState(null);
  const [notice, setNotice] = useState('');
  const activeStatuses = getActiveRentalStatuses();
  const historyStatuses = getRentalHistoryStatuses();
  const requests = account.rentals.filter((rental) =>
    REQUEST_STATUSES.has(rental.status) && !activeStatuses.includes(rental.status) && !historyStatuses.includes(rental.status)
  );

  const confirmCancellation = () => {
    if (!cancelRental) return;
    updateRental(cancelRental.id, {
      status: 'Cancelled',
      cancelledAt: new Date().toISOString(),
      depositStatus: cancelRental.paymentStatus === 'Paid' ? 'Refund processing via Khalti' : 'Not charged',
      timeline: [...(cancelRental.timeline || []), { label: 'Booking cancelled by customer', date: new Date().toISOString() }],
    });
    setNotice(`${cancelRental.id} was cancelled. Any paid security deposit remains 100% refundable.`);
    setCancelRental(null);
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-blue-100 bg-gradient-to-r from-[#EAF3FF] to-white p-5 sm:p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">Customer account</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold text-gray-900 sm:text-2xl">Rental Requests</h1>
        <p className="mt-1 text-xs text-gray-500 sm:text-sm">Requests awaiting vendor confirmation are not shown as active rentals.</p>
        <Link to="/account/rentals" className="mt-3 inline-flex text-xs font-bold text-[var(--color-primary)] hover:underline">← Back to active rentals</Link>
      </header>

      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}

      {requests.length ? (
        <div className="space-y-3">
          {requests.map((rental) => (
            <article key={rental.id} className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5">
              <img src={rental.image} alt={rental.equipmentName} className="h-20 w-20 rounded-xl bg-blue-50 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[10px] font-bold text-gray-400">{rental.id}</p>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">{rental.status}</span>
                </div>
                <h2 className="mt-1 text-sm font-extrabold text-gray-900">{rental.equipmentName}</h2>
                <p className="mt-1 text-xs text-gray-500">{rental.vendor} · {formatRentalDate(rental.startDate)} – {formatRentalDate(rental.endDate)}</p>
                <p className="mt-1 text-xs font-semibold text-gray-700">Total paid: {formatPrice(rental.totalPaid || rental.rentalCost)} · Deposit: {formatPrice(rental.refundableDeposit)}</p>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <Link to={`/account/rentals/${rental.id}`} className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[11px] font-bold text-gray-700">View details</Link>
                {['Requested', 'Request received', 'Confirmed'].includes(rental.status) && (
                  <button type="button" onClick={() => setCancelRental(rental)} className="rounded-xl border border-rose-200 px-3 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-50">
                    Cancel request
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-12 text-center">
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">No pending rental requests</h2>
          <p className="mt-1 text-xs text-gray-500">New bookings will appear here while vendor confirmation is pending.</p>
          <Link to="/equipment" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Browse equipment</Link>
        </div>
      )}

      {cancelRental && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCancelRental(null);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="cancel-rental-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <h2 id="cancel-rental-title" className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Cancel this request?</h2>
            <p className="mt-2 text-sm text-gray-600">{cancelRental.equipmentName} · {cancelRental.id}</p>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">No future rental fee will be charged. Any paid security deposit remains 100% refundable.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setCancelRental(null)} className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700">Keep request</button>
              <button type="button" onClick={confirmCancellation} className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">Confirm cancellation</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
