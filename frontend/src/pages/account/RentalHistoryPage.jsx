import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { REVIEW_REWARD_POINTS } from '../../utils/rewardsStore.js';
import { formatRentalDate, getRentalHistoryStatuses } from '../../utils/rentalFlow.js';

export default function RentalHistoryPage() {
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All history');
  const historyStatuses = getRentalHistoryStatuses();
  const history = useMemo(() => account.rentals
    .filter((rental) => historyStatuses.includes(rental.status))
    .filter((rental) => {
      const matchesStatus = status === 'All history' || rental.status === status;
      const matchesQuery = `${rental.id} ${rental.equipmentName} ${rental.vendor}`.toLowerCase().includes(query.trim().toLowerCase());
      return matchesStatus && matchesQuery;
    })
    .sort((first, second) => Date.parse(second.endDate) - Date.parse(first.endDate)), [account.rentals, historyStatuses, query, status]);

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-blue-100 bg-gradient-to-r from-[#EAF3FF] to-white p-5 sm:p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">Customer account</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold text-gray-900 sm:text-2xl">Rental History</h1>
        <p className="mt-1 text-xs text-gray-500 sm:text-sm">Completed, returned, cancelled, and expired rental records are kept separate from active bookings.</p>
      </header>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <label className="text-[11px] font-bold text-gray-600">
            Search rental history
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Equipment, vendor, booking ID" className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 px-3 text-xs outline-none focus:border-blue-400" />
          </label>
          <label className="text-[11px] font-bold text-gray-600">
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs">
              <option>All history</option>
              {historyStatuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </section>

      {history.length ? (
        <div className="space-y-3">
          {history.map((rental) => (
            <article key={rental.id} className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5">
              <img src={rental.image} alt={rental.equipmentName} className="h-24 w-full rounded-xl bg-blue-50 object-cover sm:h-20 sm:w-24" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-gray-400">{rental.id}</span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold text-gray-700">{rental.status}</span>
                </div>
                <h2 className="mt-1 text-sm font-extrabold text-gray-900">{rental.equipmentName}</h2>
                <p className="mt-1 text-xs text-gray-500">{rental.vendor} · {formatRentalDate(rental.startDate)} – {formatRentalDate(rental.endDate)}</p>
              </div>
              <div className="text-xs sm:text-right">
                <p className="font-bold text-gray-800">Rental: {formatPrice(rental.rentalCost)}</p>
                <p className="mt-1 text-emerald-700">Deposit: {rental.depositStatus || 'Refund status available in details'}</p>
              </div>
              <div className="flex flex-col gap-2 sm:min-w-[155px]">
                <Link to={rental.equipmentId ? `/equipment/${encodeURIComponent(rental.equipmentId)}` : '/equipment'} className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[11px] font-bold text-gray-700 hover:border-blue-200 hover:text-[var(--color-primary)]">
                  Rent Again
                </Link>
                {['Completed', 'Returned'].includes(rental.status) && !rental.review && (
                  <Link to={`/account/rentals/${rental.id}?action=review`} className="rounded-xl bg-[var(--color-primary)] px-3 py-2 text-center text-[11px] font-bold text-white">
                    <span className="flex flex-col leading-tight">
                      <span>Write a Review</span>
                      <span className="mt-0.5 text-[9px] font-semibold opacity-80">(Earn {REVIEW_REWARD_POINTS} ePoints)</span>
                    </span>
                  </Link>
                )}
                {rental.review && <span className="self-center text-[10px] font-semibold text-emerald-700">Reviewed · {rental.review.rating}/5</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-12 text-center">
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">
            {query || status !== 'All history' ? 'No history matches those filters' : 'No rental history yet'}
          </h2>
          <p className="mt-1 text-xs text-gray-500">Completed and cancelled rentals will appear here.</p>
          {(query || status !== 'All history') && (
            <button type="button" onClick={() => { setQuery(''); setStatus('All history'); }} className="mt-3 text-xs font-bold text-[var(--color-primary)] hover:underline">
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
