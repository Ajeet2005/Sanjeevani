/*
 * RentalsPage.jsx — My Rentals (/account/rentals)
 * Displays medical equipment rental history, duration & status,
 * Khalti payment + 100% refundable security deposit status, and return tracking.
 */
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';

export default function RentalsPage() {
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const { rentals } = account;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          My Rentals
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Track rented medical equipment, rental durations, return schedules, and 100% refundable deposits.
        </p>
      </div>

      {rentals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm font-bold text-gray-800">No medical equipment rentals yet</p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Rent wheelchairs, hospital beds, and oxygen concentrators with a 100% refundable security deposit.
          </p>
          <Link
            to="/equipment"
            className="inline-flex px-5 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold"
          >
            Browse Equipment Rentals
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => {
            const isActive = rental.status === 'Active';
            return (
              <div key={rental.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-4">
                    <img
                      src={rental.image}
                      alt={rental.equipmentName}
                      className="w-16 h-16 rounded-xl object-cover bg-gray-50 border border-gray-100 flex-shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold font-mono text-gray-500">{rental.id}</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isActive
                              ? 'bg-blue-50 text-[var(--color-primary)] border-blue-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {rental.status}
                        </span>
                      </div>
                      <h2 className="text-sm sm:text-base font-extrabold text-gray-900 mt-1">
                        {rental.equipmentName}
                      </h2>
                      <p className="text-xs text-gray-500">{rental.vendor}</p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right flex-shrink-0">
                    <p className="text-[11px] text-gray-400">Daily Rate</p>
                    <p className="text-sm font-extrabold text-[var(--color-primary)]">
                      {formatPrice(rental.ratePerDay)} / day
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
                  <div className="bg-gray-50/80 rounded-xl p-3.5">
                    <p className="text-gray-400 font-semibold">Rental Duration</p>
                    <p className="text-gray-900 font-bold mt-1">
                      {rental.startDate} → {rental.endDate}
                    </p>
                    <p className="text-gray-500 mt-0.5">{rental.durationDays} days</p>
                  </div>

                  <div className="bg-gray-50/80 rounded-xl p-3.5">
                    <p className="text-gray-400 font-semibold">Payment &amp; Deposit</p>
                    <p className="text-gray-900 font-bold mt-1">
                      Rental: {formatPrice(rental.rentalCost)} ({rental.paymentMethod})
                    </p>
                    <p className="text-emerald-700 font-semibold mt-0.5">
                      Deposit: {formatPrice(rental.refundableDeposit)} · {rental.depositStatus}
                    </p>
                  </div>

                  <div className="bg-gray-50/80 rounded-xl p-3.5">
                    <p className="text-gray-400 font-semibold">Return Tracking</p>
                    <p className="text-gray-900 font-semibold mt-1 leading-relaxed">
                      {rental.returnTracking}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
