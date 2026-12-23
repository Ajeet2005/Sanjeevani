import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';
import { REVIEW_REWARD_POINTS } from '../../utils/rewardsStore.js';
import { calculateRentalQuote, formatRentalDate, getRentalDuration, isEquipmentAvailable, toDateInput } from '../../utils/rentalFlow.js';

function addDays(value, days) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return toDateInput(new Date());
  date.setDate(date.getDate() + days);
  return toDateInput(date);
}

function findEquipment(rental) {
  const byId = RENTAL_EQUIPMENT.find((item) => item.id === rental.equipmentId);
  if (byId) return byId;
  const name = String(rental.equipmentName || '').toLowerCase();
  return RENTAL_EQUIPMENT.find((item) =>
    item.name.toLowerCase().split(' ').some((word) => word.length > 4 && name.includes(word))
  );
}

export default function RentalDetailsPage() {
  const { rentalId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { account, updateRental, submitRentalReview } = useAccount();
  const { formatPrice } = useCurrency();
  const rental = account.rentals.find((item) => item.id === rentalId);
  const equipment = rental ? findEquipment(rental) : null;
  const [todayInput] = useState(() => toDateInput(new Date()));
  const action = searchParams.get('action') || '';
  const [newReturnDate, setNewReturnDate] = useState(() => rental ? addDays(rental.endDate, 7) : '');
  const [returnDate, setReturnDate] = useState(() => toDateInput(new Date()));
  const [returnMethod, setReturnMethod] = useState('Collection');
  const [returnInstructions, setReturnInstructions] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [agreementOpen, setAgreementOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const extensionEndDate = rental?.extensionRequest?.newReturnDate
    ? toDateInput(new Date(rental.extensionRequest.newReturnDate))
    : newReturnDate;
  const extensionDays = rental ? getRentalDuration(toDateInput(new Date(rental.endDate)), extensionEndDate) : 0;
  const extensionQuote = useMemo(
    () => equipment && rental && extensionDays > 0
      ? calculateRentalQuote({ ...equipment, minRentalDays: 1 }, toDateInput(new Date(rental.endDate)), extensionEndDate)
      : null,
    [equipment, extensionDays, extensionEndDate, rental],
  );
  const extensionAvailable = Boolean(
    equipment && rental && extensionDays > 0 &&
    isEquipmentAvailable(equipment, account.rentals, toDateInput(new Date(rental.endDate)), extensionEndDate, rental.id)
  );

  if (!rental) {
    return (
      <section className="rounded-2xl border border-dashed border-blue-200 bg-white p-8 text-center">
        <h1 className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Rental not found</h1>
        <p className="mt-1 text-sm text-gray-500">This booking may have been removed from the current demo account.</p>
        <Link to="/account/rentals" className="mt-4 inline-flex rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">Back to My Rentals</Link>
      </section>
    );
  }

  const addTimelineEvent = (label) => [
    ...(rental.timeline || []),
    { label, date: new Date().toISOString() },
  ];

  const closeAction = () => {
    setSearchParams({});
  };

  const submitExtension = (event) => {
    event.preventDefault();
    if (extensionDays < 1) {
      setNotice('Choose a new return date after the current return date.');
      return;
    }
    if (!extensionAvailable || !extensionQuote?.valid) {
      setNotice('The equipment is not available for the full extension period. Choose another return date.');
      return;
    }
    updateRental(rental.id, {
      status: 'Extension Requested',
      extensionRequest: {
        newReturnDate: formatRentalDate(newReturnDate),
        additionalDays: extensionDays,
        additionalCost: extensionQuote.rentalFee,
        status: 'Pending vendor review',
        requestedAt: new Date().toISOString(),
      },
      timeline: addTimelineEvent(`Extension requested through ${formatRentalDate(newReturnDate)}`),
    });
    setNotice('Extension request saved. The rental remains active while vendor approval is pending.');
    closeAction();
  };

  const decideExtension = (approved) => {
    if (!rental.extensionRequest) return;
    if (approved && !extensionAvailable) {
      setNotice('The extension cannot be approved because those dates are no longer available.');
      return;
    }
    if (approved) {
      updateRental(rental.id, {
        status: 'Active',
        endDate: rental.extensionRequest.newReturnDate,
        durationDays: rental.durationDays + rental.extensionRequest.additionalDays,
        rentalCost: rental.rentalCost + rental.extensionRequest.additionalCost,
        extensionRequest: { ...rental.extensionRequest, status: 'Approved in demo' },
        timeline: addTimelineEvent(`Extension approved through ${rental.extensionRequest.newReturnDate}`),
      });
      setNotice('Extension approved in the local demo. The booking schedule and rental total were updated.');
      return;
    }
    updateRental(rental.id, {
      status: 'Active',
      extensionRequest: { ...rental.extensionRequest, status: 'Declined in demo' },
      timeline: addTimelineEvent('Extension request declined in demo'),
    });
    setNotice('Extension request declined in the local demo. The original return date remains unchanged.');
  };

  const submitReturnRequest = (event) => {
    event.preventDefault();
    const selectedDate = new Date(`${returnDate}T12:00:00`);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate < new Date(new Date().toDateString())) {
      setNotice('Choose a return date that is today or later.');
      return;
    }
    updateRental(rental.id, {
      status: 'Return Requested',
      returnRequest: {
        date: returnDate,
        method: returnMethod,
        instructions: returnInstructions.trim(),
        status: 'Awaiting vendor confirmation',
      },
      ...(rental.extensionRequest?.status === 'Pending vendor review' && {
        extensionRequest: { ...rental.extensionRequest, status: 'Cancelled due to return request' },
      }),
      returnTracking: `Return requested for ${formatRentalDate(returnDate)} · ${returnMethod}`,
      timeline: addTimelineEvent(`Return requested for ${formatRentalDate(returnDate)}`),
    });
    setNotice('Return request saved. The vendor confirmation is simulated for this demo.');
    closeAction();
  };

  const markEquipmentReturned = () => {
    updateRental(rental.id, {
      status: 'Inspection Pending',
      actualReturnDate: formatRentalDate(new Date()),
      returnRequest: { ...rental.returnRequest, status: 'Equipment returned; inspection pending' },
      depositStatus: 'Inspection pending · 100% refundable',
      returnTracking: 'Equipment returned · awaiting inspection',
      timeline: addTimelineEvent('Equipment returned; inspection pending'),
    });
    setNotice('Return recorded in the demo. The full deposit remains refundable while inspection is pending.');
  };

  const completeInspection = () => {
    updateRental(rental.id, {
      status: 'Completed',
      returnRequest: { ...rental.returnRequest, status: 'Inspection completed' },
      depositStatus: 'Refunded via Khalti',
      returnTracking: 'Inspection complete · 100% deposit refund processed via Khalti',
      timeline: addTimelineEvent('Inspection completed; full deposit refund processed via Khalti'),
    });
    setNotice('Demo inspection completed and the full security deposit was marked refunded via Khalti.');
  };

  const cancelBooking = () => {
    updateRental(rental.id, {
      status: 'Cancelled',
      cancelledAt: new Date().toISOString(),
      depositStatus: rental.paymentStatus === 'Paid' ? 'Refund processing via Khalti' : 'Not charged',
      timeline: addTimelineEvent('Booking cancelled by customer'),
    });
    setNotice('Booking cancelled in the demo. Any paid security deposit remains 100% refundable.');
  };

  const submitReview = (event) => {
    event.preventDefault();
    if (!reviewText.trim()) {
      setNotice('Add a short comment about your equipment rental experience.');
      return;
    }
    if (!submitRentalReview(rental.id, Number(rating), reviewText.trim())) {
      setNotice('This rental is no longer eligible for a review.');
      return;
    }
    setReviewText('');
    setNotice(`Your review was saved and ${REVIEW_REWARD_POINTS} ePoints were added to your rewards.`);
    closeAction();
  };

  const isPending = ['Requested', 'Request received', 'Confirmed'].includes(rental.status);
  const isOngoing = ['Active', 'Return Requested', 'Return Scheduled', 'Return Due', 'Extension Requested', 'Inspection Pending'].includes(rental.status);
  const backPath = isOngoing ? '/account/rentals' : rental.status === 'Completed' || rental.status === 'Returned' || rental.status === 'Cancelled' ? '/account/rentals/history' : '/account/rentals/requests';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={backPath} className="text-xs font-bold text-[var(--color-primary)] hover:underline">← Back to {isOngoing ? 'active rentals' : rental.status === 'Completed' || rental.status === 'Returned' || rental.status === 'Cancelled' ? 'rental history' : 'rental requests'}</Link>
        {rental.vendorEmail && <a href={`mailto:${rental.vendorEmail}?subject=${encodeURIComponent(`Rental ${rental.id}`)}`} className="rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-[var(--color-primary)]">Contact vendor</a>}
      </div>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xs">
        <div className="relative isolate overflow-hidden bg-[#1A56DB] px-5 py-5 text-white sm:px-7">
          <img src="/images/admin/rentals.webp" alt="" aria-hidden="true" className="absolute inset-y-0 right-0 h-full w-[62%] object-cover object-[85%_center] opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1555D9] via-[#1555D9]/90 to-[#1555D9]/15" />
          <div className="relative max-w-[85%]">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">Rental booking · {rental.id}</p>
            <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">{rental.equipmentName}</h1>
            <p className="mt-1 text-xs text-blue-50">{rental.vendor} · {rental.status}</p>
          </div>
        </div>

        <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(250px,0.7fr)]">
          <div className="space-y-4">
            <section className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Rental period</p>
                <p className="mt-1 text-xs font-bold text-gray-800">{formatRentalDate(rental.startDate)} – {formatRentalDate(rental.endDate)}</p>
                <p className="mt-1 text-[11px] text-gray-500">{rental.durationDays} days</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Delivery</p>
                <p className="mt-1 text-xs font-bold text-gray-800">{rental.deliveryOption || 'Delivery'}</p>
                <p className="mt-1 text-[11px] text-gray-500">{rental.deliveryAddress || 'Address saved with booking'}</p>
              </div>
            </section>

            <section className="rounded-xl border border-gray-100 p-4">
              <h2 className="text-xs font-extrabold text-gray-900">Rental timeline</h2>
              <ol className="mt-3 space-y-3">
                {(rental.timeline?.length ? rental.timeline : [{ label: 'Booking confirmed', date: rental.startDate }]).map((event, index) => (
                  <li key={`${event.label}-${index}`} className="flex gap-3">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <p className="text-xs font-semibold text-gray-700">{event.label}</p>
                      <time className="shrink-0 text-[10px] text-gray-400">{formatRentalDate(event.date, { month: 'short', day: 'numeric' })}</time>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {rental.extensionRequest && (
              <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <h2 className="text-xs font-extrabold text-gray-900">Extension request · {rental.extensionRequest.status}</h2>
                <p className="mt-1 text-xs text-gray-600">
                  Requested through {rental.extensionRequest.newReturnDate} · {formatPrice(rental.extensionRequest.additionalCost)}
                </p>
                {rental.extensionRequest.status === 'Pending vendor review' && !rental.returnRequest && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => decideExtension(true)} className="rounded-lg bg-[var(--color-primary)] px-3 py-2 text-[10px] font-bold text-white">Simulate vendor approval</button>
                    <button type="button" onClick={() => decideExtension(false)} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-[10px] font-bold text-gray-700">Simulate vendor rejection</button>
                  </div>
                )}
              </section>
            )}

            {rental.returnRequest && (
              <section className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                <h2 className="text-xs font-extrabold text-gray-900">Return · {rental.returnRequest.status}</h2>
                <p className="mt-1 text-xs text-gray-600">
                  {formatRentalDate(rental.returnRequest.date)} · {rental.returnRequest.method}
                </p>
                {rental.status === 'Return Requested' && (
                  <button type="button" onClick={markEquipmentReturned} className="mt-3 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-[10px] font-bold text-white">
                    Simulate equipment returned
                  </button>
                )}
                {rental.status === 'Inspection Pending' && (
                  <button type="button" onClick={completeInspection} className="mt-3 rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-bold text-white">
                    Complete inspection &amp; refund deposit
                  </button>
                )}
              </section>
            )}

            {rental.review && (
              <section className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <h2 className="text-xs font-extrabold text-gray-900">Your rental review · {rental.review.rating}/5</h2>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">{rental.review.comment}</p>
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <section className="rounded-xl bg-[#F7FAFF] p-4">
              <h2 className="text-xs font-extrabold text-gray-900">Payment &amp; deposit</h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2"><dt className="text-gray-500">Rental fee</dt><dd className="font-bold text-gray-800">{formatPrice(rental.rentalCost)}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-gray-500">Delivery</dt><dd className="font-bold text-gray-800">{formatPrice(rental.deliveryFee || 0)}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-gray-500">Paid via</dt><dd className="font-bold text-gray-800">{rental.paymentMethod || 'Khalti'}</dd></div>
                <div className="flex justify-between gap-2 border-t border-blue-100 pt-2.5"><dt className="font-semibold text-gray-700">Refundable deposit</dt><dd className="font-extrabold text-emerald-700">{formatPrice(rental.refundableDeposit)}</dd></div>
                <div className="rounded-lg bg-white p-2.5 text-[10px] font-semibold text-emerald-700">{rental.depositStatus || 'Held · 100% refundable'}</div>
              </dl>
            </section>

            <section className="rounded-xl border border-gray-100 p-4">
              <h2 className="text-xs font-extrabold text-gray-900">Rental agreement</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-500">Review the agreed dates, return process, and fully refundable deposit terms.</p>
              <button type="button" onClick={() => setAgreementOpen(true)} className="mt-3 text-xs font-bold text-[var(--color-primary)] hover:underline">View rental agreement</button>
            </section>

            <section className="space-y-2">
              {isOngoing && !rental.returnRequest && rental.extensionRequest?.status !== 'Pending vendor review' && (
                <>
                  <button type="button" onClick={() => setSearchParams({ action: 'extend' })} className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Request extension</button>
                  <button type="button" onClick={() => setSearchParams({ action: 'return' })} className="w-full rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-bold text-[var(--color-primary)]">Request return</button>
                </>
              )}
              {isPending && (
                <button type="button" onClick={cancelBooking} className="w-full rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-700">Cancel booking</button>
              )}
              {['Completed', 'Returned'].includes(rental.status) && !rental.review && (
                <button type="button" onClick={() => setSearchParams({ action: 'review' })} className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Review this rental</button>
              )}
            </section>
          </aside>
        </div>
      </section>

      {action === 'extend' && isOngoing && (
        <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-extrabold text-gray-900">Request a rental extension</h2><p className="mt-1 text-xs text-gray-500">The vendor must approve the additional dates.</p></div>
            <button type="button" onClick={closeAction} aria-label="Close extension form" className="rounded-lg px-2 py-1 text-gray-400 hover:bg-gray-100">×</button>
          </div>
          <form onSubmit={submitExtension} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="text-xs font-bold text-gray-700">
              New return date
              <input type="date" min={toDateInput(new Date(rental.endDate))} value={newReturnDate} onChange={(event) => setNewReturnDate(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm" />
            </label>
            <div className="text-xs text-gray-600">
              {extensionDays > 0 ? `${extensionDays} extra days · ${formatPrice(extensionQuote?.rentalFee || 0)}` : 'Choose a later return date'}
              <p className={`mt-1 font-semibold ${extensionAvailable ? 'text-emerald-700' : 'text-amber-700'}`}>{extensionAvailable ? 'Dates appear available' : 'Dates unavailable or invalid'}</p>
            </div>
            <button type="submit" disabled={!extensionAvailable || !extensionQuote?.valid} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white disabled:bg-gray-300 sm:col-span-2 sm:justify-self-end">Send extension request</button>
          </form>
        </section>
      )}

      {action === 'return' && isOngoing && (
        <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-extrabold text-gray-900">Request equipment return</h2><p className="mt-1 text-xs text-gray-500">The vendor will confirm the collection or drop-off arrangement.</p></div>
            <button type="button" onClick={closeAction} aria-label="Close return form" className="rounded-lg px-2 py-1 text-gray-400 hover:bg-gray-100">×</button>
          </div>
          <form onSubmit={submitReturnRequest} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-gray-700">
              Preferred return date
              <input type="date" min={todayInput} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm" />
            </label>
            <label className="text-xs font-bold text-gray-700">
              Return method
              <select value={returnMethod} onChange={(event) => setReturnMethod(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm">
                <option>Collection</option>
                {equipment?.supportsPickup && <option>Return to store</option>}
              </select>
            </label>
            <label className="text-xs font-bold text-gray-700 sm:col-span-2">
              Instructions (optional)
              <textarea rows="2" value={returnInstructions} onChange={(event) => setReturnInstructions(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" placeholder="Add a preferred collection time or note" />
            </label>
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white sm:col-span-2 sm:justify-self-end">Submit return request</button>
          </form>
        </section>
      )}

      {action === 'review' && ['Completed', 'Returned'].includes(rental.status) && !rental.review && (
        <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-sm font-extrabold text-gray-900">Review your rental</h2><p className="mt-1 text-xs text-gray-500">Share feedback about the equipment and rental experience.</p></div>
            <button type="button" onClick={closeAction} aria-label="Close review form" className="rounded-lg px-2 py-1 text-gray-400 hover:bg-gray-100">×</button>
          </div>
          <form onSubmit={submitReview} className="mt-4 space-y-3">
            <label className="block text-xs font-bold text-gray-700">
              Rating
              <select value={rating} onChange={(event) => setRating(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm sm:w-48">
                {[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{score} / 5</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold text-gray-700">
              Your review
              <textarea required rows="3" value={reviewText} onChange={(event) => setReviewText(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" placeholder="How was the equipment and rental process?" />
            </label>
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Save review</button>
          </form>
        </section>
      )}

      {notice && <p role="status" className="rounded-xl bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">{notice}</p>}

      {agreementOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setAgreementOpen(false);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="agreement-title" className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <h2 id="agreement-title" className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Rental agreement</h2>
            <p className="mt-1 text-xs text-gray-500">{rental.equipmentName} · {rental.id}</p>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-gray-600">
              <li>Rental period: {formatRentalDate(rental.startDate)} to {formatRentalDate(rental.endDate)}.</li>
              <li>Return the equipment by the agreed date, or submit an extension request for vendor review.</li>
              <li>Return arrangements are confirmed with the listed rental partner.</li>
              <li>The security deposit of {formatPrice(rental.refundableDeposit)} is 100% refundable and tracked separately from rental fees.</li>
            </ul>
            <button type="button" onClick={() => setAgreementOpen(false)} className="mt-5 w-full rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Close agreement</button>
          </section>
        </div>
      )}
    </div>
  );
}
