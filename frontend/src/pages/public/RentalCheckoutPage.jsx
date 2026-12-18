import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useAuth } from '../../context/authStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';
import { calculateRentalQuote, formatRentalDate, isEquipmentAvailable } from '../../utils/rentalFlow.js';

function readBookingDraft(routeDraft) {
  if (routeDraft) return { draft: routeDraft, error: '' };
  try {
    const stored = sessionStorage.getItem('sanjeevani_rental_draft');
    return stored
      ? { draft: JSON.parse(stored), error: '' }
      : { draft: null, error: 'Your rental dates were not found. Choose equipment and dates to start a booking.' };
  } catch (error) {
    console.error('Could not read the rental checkout draft.', error);
    return { draft: null, error: 'Your saved booking details could not be read. Please choose your equipment and dates again.' };
  }
}

export default function RentalCheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { account, createRental } = useAccount();
  const { formatPrice } = useCurrency();
  const [loadedDraft] = useState(() => readBookingDraft(location.state?.draft));
  const draft = loadedDraft.draft;
  const equipment = RENTAL_EQUIPMENT.find((item) => item.id === draft?.equipmentId);
  const defaultAddress = account.addresses.find((address) => address.isDefault) || account.addresses[0];
  const [step, setStep] = useState(1);
  const [deliveryOption, setDeliveryOption] = useState('Delivery');
  const [addressChoice, setAddressChoice] = useState(defaultAddress?.id || 'new');
  const [recipientName, setRecipientName] = useState(defaultAddress?.recipientName || account.profile.fullName || '');
  const [phone, setPhone] = useState(defaultAddress?.phone || account.profile.phone || '');
  const [address, setAddress] = useState(defaultAddress ? `${defaultAddress.street}, ${defaultAddress.city}` : '');
  const [instructions, setInstructions] = useState(defaultAddress?.note || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notice, setNotice] = useState(loadedDraft.error);

  const deliveryFee = deliveryOption === 'Delivery' ? equipment?.deliveryFee || 0 : 0;
  const quote = useMemo(
    () => equipment ? calculateRentalQuote(equipment, draft.startDate, draft.endDate, deliveryFee) : null,
    [deliveryFee, draft, equipment],
  );

  if (!draft || !equipment || !quote) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section className="rounded-3xl border border-dashed border-blue-200 bg-white p-8 text-center">
          <h1 className="font-[var(--font-heading)] text-xl font-extrabold text-gray-900">Booking details unavailable</h1>
          <p className="mt-2 text-sm text-gray-500">{notice}</p>
          <Link to="/equipment" className="mt-5 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-bold text-white">
            Browse equipment
          </Link>
        </section>
      </main>
    );
  }

  const selectAddress = (event) => {
    const nextChoice = event.target.value;
    setAddressChoice(nextChoice);
    if (nextChoice === 'new') {
      setRecipientName(account.profile.fullName || '');
      setPhone(account.profile.phone || '');
      setAddress('');
      setInstructions('');
      return;
    }

    const savedAddress = account.addresses.find((item) => item.id === nextChoice);
    if (!savedAddress) return;
    setRecipientName(savedAddress.recipientName);
    setPhone(savedAddress.phone);
    setAddress(`${savedAddress.street}, ${savedAddress.city}`);
    setInstructions(savedAddress.note || '');
  };

  const validateDelivery = () => {
    if (!recipientName.trim() || !phone.trim()) return 'Enter the recipient name and phone number.';
    if (deliveryOption === 'Delivery' && !address.trim()) return 'Enter a delivery address.';
    if (!/^[+0-9()\-\s]{7,20}$/.test(phone.trim())) return 'Enter a valid contact phone number.';
    return '';
  };

  const handleNext = (event) => {
    event.preventDefault();
    if (step === 1) {
      setStep(2);
      setNotice('');
      return;
    }
    if (step === 2) {
      const deliveryError = validateDelivery();
      if (deliveryError) {
        setNotice(deliveryError);
        return;
      }
      setStep(3);
      setNotice('');
    }
  };

  const handlePayment = (event) => {
    event.preventDefault();
    const deliveryError = validateDelivery();
    if (deliveryError) {
      setStep(2);
      setNotice(deliveryError);
      return;
    }
    if (!acceptedTerms) {
      setNotice('Accept the rental terms before continuing to payment.');
      return;
    }
    if (!quote.valid) {
      setStep(1);
      setNotice(`This equipment requires a minimum rental period of ${equipment.minRentalDays} days.`);
      return;
    }
    if (!isEquipmentAvailable(equipment, account.rentals || [], draft.startDate, draft.endDate)) {
      setStep(1);
      setNotice('This equipment is no longer available for those dates. Return to the details page and choose another range.');
      return;
    }

    let rental;
    try {
      rental = createRental({
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        category: equipment.category,
        vendor: equipment.vendor,
        vendorEmail: equipment.vendorEmail,
        location: equipment.location,
        image: equipment.image,
        startDate: formatRentalDate(draft.startDate),
        endDate: formatRentalDate(draft.endDate),
        durationDays: quote.days,
        ratePerDay: equipment.ratePerDay,
        weeklyRate: equipment.weeklyRate,
        monthlyRate: equipment.monthlyRate,
        rentalCost: quote.rentalFee,
        deliveryFee: quote.deliveryFee,
        refundableDeposit: quote.deposit,
        totalPaid: quote.total,
        deliveryOption,
        deliveryAddress: deliveryOption === 'Delivery' ? address.trim() : 'Store pickup',
        recipientName: recipientName.trim(),
        deliveryPhone: phone.trim(),
        deliveryInstructions: instructions.trim(),
        rentalTermsAccepted: true,
        returnTracking: `Expected return by ${formatRentalDate(draft.endDate)}`,
      });
    } catch (error) {
      console.error('Could not create the rental booking.', error);
      setNotice('The booking could not be saved. Please try again.');
      return;
    }

    try {
      sessionStorage.removeItem('sanjeevani_rental_draft');
    } catch (error) {
      console.warn('Could not clear the completed rental checkout draft.', error);
    }
    navigate(`/account/rentals/confirmation/${rental.id}`);
  };

  const simulateFailure = () => setNotice('The simulated Khalti payment did not complete. No booking was created; you can retry or cancel.');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/equipment/checkout' }} />;
  }

  return (
    <main className="min-h-screen bg-[var(--color-gray-50)] py-6 sm:py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link to={`/equipment/${equipment.id}`} className="text-xs font-bold text-[var(--color-primary)] hover:underline">
          ← Edit rental dates
        </Link>
        <div className="mt-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-xs sm:p-7">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">Rental checkout</p>
          <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-gray-900">Confirm your equipment rental</h1>
          <div className="mt-5 grid grid-cols-3 gap-2" aria-label="Checkout progress">
            {['Rental details', 'Delivery & terms', 'Khalti payment'].map((label, index) => (
              <div key={label} className={`rounded-xl px-2 py-2.5 text-center text-[10px] font-bold sm:text-xs ${
                step === index + 1 ? 'bg-[#1A56DB] text-white' : step > index + 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-50 text-gray-400'
              }`}>
                {index + 1}. {label}
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
            <form onSubmit={step === 3 ? handlePayment : handleNext} className="space-y-4">
              {step === 1 && (
                <section className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                  <h2 className="text-sm font-extrabold text-gray-900">Rental details</h2>
                  <div className="mt-4 flex items-center gap-3">
                    <img src={equipment.image} alt="" className="h-16 w-16 rounded-xl bg-blue-50 object-cover" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900">{equipment.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{equipment.vendor} · Booking after payment: vendor confirmation pending</p>
                    </div>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-gray-50 p-3"><dt className="text-gray-500">Rental period</dt><dd className="mt-1 font-bold text-gray-900">{draft.durationDays} days</dd></div>
                    <div className="rounded-xl bg-gray-50 p-3"><dt className="text-gray-500">Dates</dt><dd className="mt-1 font-bold text-gray-900">{formatRentalDate(draft.startDate)} – {formatRentalDate(draft.endDate)}</dd></div>
                  </dl>
                </section>
              )}

              {step === 2 && (
                <section className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                  <h2 className="text-sm font-extrabold text-gray-900">Delivery information</h2>
                  <label className="mt-4 block text-xs font-bold text-gray-700">
                    Delivery method
                    <select value={deliveryOption} onChange={(event) => setDeliveryOption(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm">
                      <option>Delivery</option>
                      {equipment.supportsPickup && <option>Store pickup</option>}
                    </select>
                  </label>
                  <label className="mt-3 block text-xs font-bold text-gray-700">
                    Saved address
                    <select value={addressChoice} onChange={selectAddress} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm">
                      {account.addresses.map((item) => <option key={item.id} value={item.id}>{item.label} · {item.city}</option>)}
                      <option value="new">Enter a new address</option>
                    </select>
                  </label>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-bold text-gray-700">
                      Recipient name
                      <input required value={recipientName} onChange={(event) => setRecipientName(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm" />
                    </label>
                    <label className="text-xs font-bold text-gray-700">
                      Phone number
                      <input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm" />
                    </label>
                  </div>
                  {deliveryOption === 'Delivery' && (
                    <label className="mt-3 block text-xs font-bold text-gray-700">
                      Full address
                      <textarea required rows="2" value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" />
                    </label>
                  )}
                  <label className="mt-3 block text-xs font-bold text-gray-700">
                    Delivery instructions (optional)
                    <textarea rows="2" value={instructions} onChange={(event) => setInstructions(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm" placeholder="Anything the delivery partner should know" />
                  </label>
                </section>
              )}

              {step === 3 && (
                <>
                  <section className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                    <h2 className="text-sm font-extrabold text-gray-900">Rental agreement</h2>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-gray-600">
                      <li>Return the equipment by the agreed date or request an extension in advance.</li>
                      <li>Handle and return the equipment in the same condition, allowing for normal use.</li>
                      <li>Delivery, collection, and cancellation arrangements follow the selected vendor’s demo terms.</li>
                      <li>The security deposit is 100% refundable and will be returned via the original Khalti payment method after return processing.</li>
                    </ul>
                    <label className="mt-4 flex items-start gap-2 text-xs font-semibold text-gray-700">
                      <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-0.5 accent-[#1A56DB]" />
                      <span>I have reviewed and accept these demo rental terms.</span>
                    </label>
                  </section>
                  <section className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-gray-900">Pay with Khalti</h2>
                        <p className="mt-1 text-xs text-gray-500">This is a local payment simulation. No real payment will be processed.</p>
                      </div>
                      <span className="rounded-lg bg-[#5C2D91] px-3 py-1.5 text-xs font-extrabold text-white">Khalti</span>
                    </div>
                    <button type="button" onClick={simulateFailure} className="mt-3 text-xs font-bold text-rose-600 hover:underline">
                      Simulate payment failure
                    </button>
                  </section>
                </>
              )}

              {notice && <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-700">{notice}</p>}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  {step > 1 && (
                    <button type="button" onClick={() => { setStep(step - 1); setNotice(''); }} className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-700">
                      Back
                    </button>
                  )}
                  <Link to={`/equipment/${equipment.id}`} className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-600">
                    Cancel
                  </Link>
                </div>
                {step < 3 ? (
                  <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-extrabold text-white">
                    Continue
                  </button>
                ) : (
                  <button type="submit" disabled={!acceptedTerms} className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:bg-gray-300">
                    Simulate Khalti payment · {formatPrice(quote.total)}
                  </button>
                )}
              </div>
            </form>

            <aside className="h-fit rounded-2xl bg-[#F7FAFF] p-4 sm:p-5">
              <h2 className="text-sm font-extrabold text-gray-900">Payment summary</h2>
              <p className="mt-1 text-xs text-gray-500">{equipment.name}</p>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-2"><span className="text-gray-500">Rental fee · {quote.days} days</span><strong>{formatPrice(quote.rentalFee)}</strong></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Delivery</span><strong>{formatPrice(quote.deliveryFee)}</strong></div>
                <div className="flex justify-between gap-2"><span className="text-gray-500">Refundable deposit</span><strong>{formatPrice(quote.deposit)}</strong></div>
                <div className="flex justify-between gap-2 border-t border-blue-100 pt-3 text-sm"><span className="font-extrabold">Total due now</span><strong className="text-[var(--color-primary)]">{formatPrice(quote.total)}</strong></div>
              </div>
              <p className="mt-3 text-[10px] leading-relaxed text-emerald-700">Your deposit is 100% refundable and is not included in the rental fee.</p>
              <p className="mt-4 rounded-xl border border-blue-100 bg-white p-3 text-[10px] leading-relaxed text-gray-500">
                {deliveryOption === 'Delivery' ? `Deliver to: ${address || 'Address selected in the next step'}` : 'Store pickup selected'}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}
