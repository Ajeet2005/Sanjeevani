import { Link, useParams } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { formatRentalDate } from '../../utils/rentalFlow.js';

export default function RentalConfirmationPage() {
  const { rentalId } = useParams();
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const rental = account.rentals.find((item) => item.id === rentalId);

  if (!rental) {
    return (
      <section className="rounded-2xl border border-dashed border-blue-200 bg-white p-8 text-center">
        <h1 className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Booking confirmation unavailable</h1>
        <p className="mt-1 text-sm text-gray-500">The booking could not be found in this account.</p>
        <Link to="/account/rentals/requests" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">View rental requests</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-xs">
      <div className="bg-gradient-to-r from-[#E9F8F1] to-white px-5 py-7 text-center sm:px-8 sm:py-9">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="m5 12 4 4L19 6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">Khalti demo payment successful</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-gray-900">Rental request received</h1>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-gray-600">
          Your payment was simulated locally. The rental partner still needs to confirm availability and delivery arrangements.
        </p>
      </div>

      <div className="space-y-4 p-5 sm:p-7">
        <div className="rounded-2xl border border-gray-100 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold text-gray-400">{rental.id}</p>
              <h2 className="mt-1 text-sm font-extrabold text-gray-900">{rental.equipmentName}</h2>
              <p className="mt-1 text-xs text-gray-500">{rental.vendor}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-700">{rental.status} · vendor confirmation pending</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-[10px] text-gray-500">Rental period</p>
              <p className="mt-1 text-xs font-bold text-gray-800">{formatRentalDate(rental.startDate)} – {formatRentalDate(rental.endDate)}</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3">
              <p className="text-[10px] text-gray-500">Payment method</p>
              <p className="mt-1 text-xs font-bold text-gray-800">{rental.paymentMethod}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F7FAFF] p-4">
          <h2 className="text-xs font-extrabold text-gray-900">Payment summary</h2>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between gap-2"><span className="text-gray-500">Rental fee</span><strong>{formatPrice(rental.rentalCost)}</strong></div>
            <div className="flex justify-between gap-2"><span className="text-gray-500">Delivery</span><strong>{formatPrice(rental.deliveryFee || 0)}</strong></div>
            <div className="flex justify-between gap-2"><span className="text-gray-500">Refundable deposit</span><strong className="text-emerald-700">{formatPrice(rental.refundableDeposit)}</strong></div>
            <div className="flex justify-between gap-2 border-t border-blue-100 pt-2 text-sm"><span className="font-extrabold">Total simulated</span><strong className="text-[var(--color-primary)]">{formatPrice(rental.totalPaid)}</strong></div>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-emerald-700">The security deposit remains 100% refundable and is tracked separately from the rental fee.</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link to={`/account/rentals/${rental.id}`} className="flex-1 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-center text-xs font-extrabold text-white">View booking details</Link>
          <Link to="/account/rentals/requests" className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-xs font-bold text-gray-700">View rental requests</Link>
        </div>
      </div>
    </section>
  );
}
