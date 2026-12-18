import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EquipmentPlaceholder } from '../../components/common/EquipmentCard.jsx';
import { useAccount } from '../../context/accountStore.js';
import { useAuth } from '../../context/authStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';
import { calculateRentalQuote, getRentalDuration, isEquipmentAvailable, toDateInput } from '../../utils/rentalFlow.js';

function addDays(dateValue, days) {
  const date = new Date(`${dateValue}T12:00:00`);
  date.setDate(date.getDate() + days);
  return toDateInput(date);
}

const EQUIPMENT_GALLERY_POOL = [
  'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1584515933487-779824d29309?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=700&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=700&auto=format&fit=crop&q=80',
];

const EQUIPMENT_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'usage', label: 'Usage Instructions' },
  { id: 'safety', label: 'Safety & Hygiene' },
  { id: 'reviews', label: 'Reviews' },
];

export default function EquipmentDetailsPage() {
  const { equipmentId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const equipment = RENTAL_EQUIPMENT.find((item) => item.id === equipmentId);
  const [todayInput] = useState(() => toDateInput(new Date()));
  const [imageError, setImageError] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [startDate, setStartDate] = useState(() => toDateInput(new Date()));
  const [endDate, setEndDate] = useState(() => addDays(toDateInput(new Date()), equipment?.minRentalDays || 1));
  const [notice, setNotice] = useState('');
  const deliveryFee = equipment?.deliveryFee || 0;
  const quote = useMemo(
    () => equipment ? calculateRentalQuote(equipment, startDate, endDate, deliveryFee) : null,
    [deliveryFee, endDate, equipment, startDate],
  );
  const available = equipment && isEquipmentAvailable(equipment, account.rentals || [], startDate, endDate);
  const minimumReturnDate = equipment ? addDays(startDate, equipment.minRentalDays) : '';

  if (!equipment) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-xs">
          <h1 className="font-[var(--font-heading)] text-2xl font-extrabold text-gray-900">Equipment not found</h1>
          <p className="mt-2 text-sm text-gray-500">This listing may have been removed or is no longer available.</p>
          <Link to="/equipment" className="mt-5 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-xs font-bold text-white">
            Browse equipment
          </Link>
        </section>
      </main>
    );
  }

  const handleStartDateChange = (event) => {
    const nextStartDate = event.target.value;
    setStartDate(nextStartDate);
    if (getRentalDuration(nextStartDate, endDate) < equipment.minRentalDays) {
      setEndDate(addDays(nextStartDate, equipment.minRentalDays));
    }
    setNotice('');
  };

  const handleBooking = () => {
    if (!quote.valid) {
      setNotice(`Choose at least ${equipment.minRentalDays} rental days.`);
      return;
    }
    if (!available) {
      setNotice('This equipment is not available for those dates. Choose a different date range.');
      return;
    }

    const draft = {
      equipmentId: equipment.id,
      startDate,
      endDate,
      durationDays: quote.days,
      rentalCost: quote.rentalFee,
      refundableDeposit: quote.deposit,
      deliveryFee: quote.deliveryFee,
      total: quote.total,
      image: equipment.image,
    };

    try {
      sessionStorage.setItem('sanjeevani_rental_draft', JSON.stringify(draft));
    } catch (error) {
      console.error('Could not save the rental checkout draft.', error);
      setNotice('Your booking details could not be saved. Check browser storage and try again.');
      return;
    }

    navigate(isAuthenticated ? '/equipment/checkout' : '/login', {
      state: { from: '/equipment/checkout' },
    });
  };

  return (
    <main className="min-h-screen bg-[var(--color-gray-50)] py-6 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-gray-500">
          <Link to="/" className="hover:text-[var(--color-primary)]">Home</Link>
          <span className="mx-2" aria-hidden="true">›</span>
          <Link to="/equipment" className="hover:text-[var(--color-primary)]">Equipment Rental</Link>
          <span className="mx-2" aria-hidden="true">›</span>
          <span className="font-semibold text-gray-800" aria-current="page">{equipment.name}</span>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
          <section className="rounded-3xl border border-gray-100 bg-white p-4 shadow-xs sm:p-6">
            {(() => {
              const gallery = [...new Set([equipment.image, ...EQUIPMENT_GALLERY_POOL].filter(Boolean))].slice(0, 4);
              const currentImage = gallery[selectedImageIdx] || equipment.image;
              return (
                <>
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-[#F0F6FF]">
                    {imageError ? (
                      <EquipmentPlaceholder category={equipment.category} />
                    ) : (
                      <img
                        src={currentImage}
                        alt={equipment.name}
                        className="h-full w-full object-cover transition duration-200 hover:scale-105"
                        onError={() => setImageError(true)}
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold text-[var(--color-primary)] shadow-sm">
                      {equipment.category}
                    </span>
                  </div>

                  {/* 4-Thumbnail Gallery Strip */}
                  <div className="mt-3.5 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)}
                      aria-label="Previous equipment image"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] cursor-pointer"
                    >
                      ‹
                    </button>
                    <div className="flex items-center gap-2 overflow-x-auto py-0.5">
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={`${equipment.id}-thumb-${idx}`}
                          type="button"
                          onClick={() => {
                            setImageError(false);
                            setSelectedImageIdx(idx);
                          }}
                          className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-gray-50 transition cursor-pointer ${
                            idx === selectedImageIdx ? 'border-[var(--color-primary)] ring-2 ring-blue-100' : 'border-gray-200 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img src={imgUrl} alt={`${equipment.name} view ${idx + 1}`} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedImageIdx((prev) => (prev + 1) % gallery.length)}
                      aria-label="Next equipment image"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] cursor-pointer"
                    >
                      ›
                    </button>
                  </div>
                </>
              );
            })()}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                {equipment.availableUnits} units available
              </span>
              <span className="text-xs font-bold text-amber-600">★ {equipment.rating} · {equipment.reviewsCount} reviews</span>
            </div>
            <h1 className="mt-3 font-[var(--font-heading)] text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl">
              {equipment.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{equipment.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Rental condition</p>
                <p className="mt-1 text-xs font-bold text-gray-800">{equipment.condition}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Minimum duration</p>
                <p className="mt-1 text-xs font-bold text-gray-800">{equipment.minRentalDays} days</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Rental partner</p>
                <p className="mt-1 text-xs font-bold text-gray-800">{equipment.vendor}</p>
                <p className="mt-0.5 text-[11px] text-gray-500">{equipment.location}</p>
              </div>
              <div className="rounded-xl bg-gray-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Delivery and pickup</p>
                <p className="mt-1 text-xs font-bold text-gray-800">
                  Delivery available{equipment.supportsPickup ? ' · store pickup available' : ''}
                </p>
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_35px_rgba(26,86,219,0.08)] sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-[var(--font-heading)] text-lg font-extrabold text-gray-900">Choose your rental dates</h2>
            <p className="mt-1 text-xs text-gray-500">The quote updates when you change the date range.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <label className="text-xs font-bold text-gray-700">
                Rental start
                <input
                  type="date"
                  value={startDate}
                  min={todayInput}
                  onChange={handleStartDateChange}
                  className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-xs font-bold text-gray-700">
                Expected return
                <input
                  type="date"
                  value={endDate}
                  min={minimumReturnDate}
                  onChange={(event) => {
                    setEndDate(event.target.value);
                    setNotice('');
                  }}
                  className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>

            <div className={`mt-3 rounded-xl px-3.5 py-3 text-xs font-semibold ${
              available ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
            }`} aria-live="polite">
              {available ? 'Available for the selected dates' : 'Choose another date range to check availability'}
            </div>

            <div className="mt-4 space-y-3 rounded-2xl bg-[#F7FAFF] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Rental period</span>
                <span className="font-bold text-gray-800">{quote.days || 0} days</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Rental fee</span>
                <span className="font-bold text-gray-800">{formatPrice(quote.rentalFee)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Delivery</span>
                <span className="font-bold text-gray-800">{formatPrice(quote.deliveryFee)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Refundable security deposit</span>
                <span className="font-bold text-gray-800">{formatPrice(quote.deposit)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-blue-100 pt-3 text-sm">
                <span className="font-extrabold text-gray-900">Total due</span>
                <span className="font-extrabold text-[var(--color-primary)]">{formatPrice(quote.total)}</span>
              </div>
              <p className="text-[10px] leading-relaxed text-emerald-700">
                The security deposit is 100% refundable and shown separately from your rental fee.
              </p>
            </div>

            {notice && <p role="alert" className="mt-3 text-xs font-semibold text-rose-600">{notice}</p>}
            {!quote.valid && (
              <p className="mt-3 text-xs text-amber-700">This equipment has a {equipment.minRentalDays}-day minimum rental period.</p>
            )}
            <button
              type="button"
              onClick={handleBooking}
              disabled={!quote.valid || !available}
              className="mt-4 w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[var(--color-primary-600)] disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Continue to booking
            </button>
            <p className="mt-3 text-center text-[10px] text-gray-400">100% refundable security deposit · Secured via Khalti</p>
          </aside>
        </div>

        {/* ─── Equipment Information Tabs (Matching Product Detail Page) ─── */}
        <section className="mt-6 rounded-3xl border border-gray-100 bg-white p-5 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-1 border-b border-gray-200" role="tablist">
            {EQUIPMENT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm cursor-pointer ${
                    isActive
                      ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 text-sm leading-relaxed text-gray-600">
            {activeTab === 'description' && (
              <p>{equipment.description} Supplied by {equipment.vendor} ({equipment.location}) with doorstep delivery and pickup support.</p>
            )}
            {activeTab === 'usage' && (
              <p>Review the included user manual before first use. Ensure all locks, brakes, or power connections are secured on a flat surface.</p>
            )}
            {activeTab === 'safety' && (
              <p>Every unit undergoes multi-point sanitization, mechanical inspection, and functional testing prior to dispatch ({equipment.condition}).</p>
            )}
            {activeTab === 'reviews' && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs font-bold text-gray-900">Ramesh Adhikari · Kathmandu <span className="ml-2 text-amber-500">★★★★★</span></p>
                  <p className="mt-1 text-xs text-gray-600">Clean, well-maintained equipment delivered on time. Deposit refund was smooth upon return.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
