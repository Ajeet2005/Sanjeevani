import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { getActiveRentalStatuses, formatRentalDate } from '../../utils/rentalFlow.js';

function isPastReturnDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date < today;
}

function statusFor(rental) {
  if (rental.status === 'Active' && isPastReturnDate(rental.endDate)) return 'Return due';
  return rental.status;
}

export default function RentalsPage() {
  const { account, updateRental } = useAccount();
  const { formatPrice } = useCurrency();
  const [contactRental, setContactRental] = useState(null);
  const [contactMessage, setContactMessage] = useState('');
  const [notice, setNotice] = useState('');
  const activeRentals = account.rentals.filter((rental) => getActiveRentalStatuses().includes(rental.status));
  const requestsCount = account.rentals.filter((rental) => ['Requested', 'Request received', 'Confirmed'].includes(rental.status)).length;

  const submitContactRequest = (event) => {
    event.preventDefault();
    if (!contactRental || !contactMessage.trim()) return;
    updateRental(contactRental.id, {
      supportRequest: {
        message: contactMessage.trim(),
        submittedAt: new Date().toISOString(),
        status: 'Submitted in demo',
      },
    });
    setContactRental(null);
    setContactMessage('');
    setNotice('Your support message was saved in this demo.');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="relative isolate overflow-hidden rounded-3xl border border-blue-100 bg-[#E8F2FF] shadow-xs">
        <img src="/images/admin/rentals.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[72%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C] via-[#1454C8]/95 to-[#1A56DB]/10 sm:to-transparent" />
        <div className="relative flex min-h-[168px] items-center justify-between gap-4 px-5 py-5 text-white sm:min-h-[185px] sm:px-7">
          <div className="max-w-lg">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Customer account</p>
            <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">My Rentals</h1>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-blue-50 sm:text-sm">
              Follow your current equipment rentals, return dates, and fully refundable deposits.
            </p>
          </div>
          <Link to="/equipment" className="hidden shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#164EB7] shadow-sm transition hover:bg-blue-50 sm:inline-flex">
            Browse equipment
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">Active rentals <span className="text-gray-400">({activeRentals.length})</span></h2>
          <p className="mt-1 text-xs text-gray-500">Only ongoing rentals appear here. Completed and cancelled bookings are kept in history.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {requestsCount > 0 && (
            <Link to="/account/rentals/requests" className="rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-[var(--color-primary)]">
              Requests ({requestsCount})
            </Link>
          )}
          <Link to="/account/rentals/history" className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:border-blue-200 hover:text-[var(--color-primary)]">
            View rental history
          </Link>
        </div>
      </div>

      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{notice}</p>}

      {activeRentals.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[var(--color-primary)]">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 15h18M5 15V9h14v6m-2 0v3M7 15v3m2-9V6h6v3" />
            </svg>
          </div>
          <h3 className="mt-3 font-[var(--font-heading)] text-base font-extrabold text-gray-900">No active rentals right now</h3>
          <p className="mt-1 text-xs text-gray-500">Once a booking is underway, its schedule and return actions will appear here.</p>
          <Link to="/equipment" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">
            Explore equipment
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {activeRentals.map((rental) => (
            <article key={rental.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xs">
              <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[190px_minmax(0,1fr)_190px] lg:items-center">
                <Link to={`/account/rentals/${rental.id}`} className="group relative block overflow-hidden rounded-xl bg-[#F0F6FF]">
                  <img src={rental.image} alt={rental.equipmentName} className="h-44 w-full object-cover transition duration-300 group-hover:scale-[1.03] lg:h-40" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 shadow-sm">
                    {statusFor(rental)}
                  </span>
                </Link>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-[10px] font-bold text-gray-400">{rental.id}</p>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[var(--color-primary)]">
                      {rental.durationDays} days
                    </span>
                  </div>
                  <h3 className="mt-1 font-[var(--font-heading)] text-base font-extrabold leading-snug text-gray-900">
                    <Link to={`/account/rentals/${rental.id}`} className="hover:text-[var(--color-primary)]">{rental.equipmentName}</Link>
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">{rental.vendor}</p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    <div className="rounded-xl bg-gray-50 px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-gray-400">Rental period</p>
                      <p className="mt-1 text-xs font-bold text-gray-800">{formatRentalDate(rental.startDate, { month: 'short', day: 'numeric' })} – {formatRentalDate(rental.endDate, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    <div className="rounded-xl bg-gray-50 px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-gray-400">Rental price</p>
                      <p className="mt-1 text-xs font-bold text-gray-800">{formatPrice(rental.ratePerDay)} / day</p>
                    </div>
                    <div className="rounded-xl bg-gray-50 px-3 py-2.5">
                      <p className="text-[10px] font-semibold text-gray-400">Refundable deposit</p>
                      <p className="mt-1 text-xs font-bold text-emerald-700">{formatPrice(rental.refundableDeposit)}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] font-semibold text-gray-600">
                    Return date: <span className="text-gray-900">{formatRentalDate(rental.endDate)}</span>
                  </p>
                </div>

                <div className="rounded-xl bg-[#F5F8FF] p-3.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">Quick actions</p>
                  <div className="mt-2 grid gap-2">
                    <Link to={`/account/rentals/${rental.id}?action=extend`} className="rounded-lg bg-[var(--color-primary)] px-3 py-2 text-center text-[11px] font-bold text-white hover:bg-[var(--color-primary-600)]">
                      Extend rental
                    </Link>
                    <Link to={`/account/rentals/${rental.id}?action=return`} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-center text-[11px] font-bold text-[var(--color-primary)] hover:bg-blue-50">
                      Request return
                    </Link>
                    <button type="button" onClick={() => setContactRental(rental)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-[11px] font-bold text-gray-700 hover:border-blue-200 hover:text-[var(--color-primary)]">
                      Contact support
                    </button>
                    <Link to={`/account/rentals/${rental.id}`} className="text-center text-[10px] font-bold text-gray-500 hover:text-[var(--color-primary)]">
                      View rental details
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-800">
        Every rental security deposit is 100% refundable. Its current processing status is shown in rental details.
      </div>

      {contactRental && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setContactRental(null);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="rental-support-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <h2 id="rental-support-title" className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Contact rental support</h2>
            <p className="mt-1 text-xs text-gray-500">{contactRental.equipmentName} · {contactRental.id}</p>
            <form onSubmit={submitContactRequest} className="mt-4">
              <label className="block text-xs font-bold text-gray-700">
                How can we help?
                <textarea required rows="4" value={contactMessage} onChange={(event) => setContactMessage(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" placeholder="Write a message about this rental" />
              </label>
              <p className="mt-2 text-[10px] text-gray-400">This demo saves your request locally; it does not send an email.</p>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setContactRental(null)} className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600">Cancel</button>
                <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">Save request</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
