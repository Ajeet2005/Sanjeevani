import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EquipmentCard from '../../components/common/EquipmentCard.jsx';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';

const CATEGORY_OPTIONS = [
  'All equipment',
  ...new Set(RENTAL_EQUIPMENT.map((item) => item.category)),
];

export default function EquipmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const setQuery = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) nextParams.set('q', value);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };
  const [category, setCategory] = useState('All equipment');
  const [vendor, setVendor] = useState('All vendors');
  const [maxDailyRate, setMaxDailyRate] = useState(500);
  const [duration, setDuration] = useState('Any duration');
  const [availability, setAvailability] = useState('Any availability');
  const [sort, setSort] = useState('popular');
  const [filtersOpen, setFiltersOpen] = useState(false);


  const vendors = useMemo(
    () => [...new Set(RENTAL_EQUIPMENT.map((item) => item.vendor))],
    [],
  );
  const filteredEquipment = useMemo(() => {
    const search = query.trim().toLowerCase();
    const filtered = RENTAL_EQUIPMENT.filter((item) => {
      const matchesSearch = !search ||
        `${item.name} ${item.category} ${item.vendor} ${item.location}`.toLowerCase().includes(search);
      const matchesCategory = category === 'All equipment' || item.category === category;
      const matchesVendor = vendor === 'All vendors' || item.vendor === vendor;
      const matchesRate = item.ratePerDay <= maxDailyRate;
      const matchesAvailability = availability === 'Any availability' ||
        (availability === 'Available now' && item.availableUnits > 0) ||
        (availability === 'Limited units' && item.availableUnits <= 4);
      const matchesDuration = duration === 'Any duration' ||
        (duration === 'Under one week' && item.minRentalDays < 7) ||
        (duration === 'One week or more' && item.minRentalDays >= 7);
      return matchesSearch && matchesCategory && matchesVendor && matchesRate && matchesDuration && matchesAvailability;
    });

    return filtered.sort((first, second) => {
      if (sort === 'price-low') return first.ratePerDay - second.ratePerDay;
      if (sort === 'price-high') return second.ratePerDay - first.ratePerDay;
      if (sort === 'rating') return second.rating - first.rating;
      return second.reviewsCount - first.reviewsCount;
    });
  }, [availability, category, duration, maxDailyRate, query, sort, vendor]);

  const visibleEquipment = filteredEquipment;
  const hasFilters = query || category !== 'All equipment' || vendor !== 'All vendors' || maxDailyRate !== 500 || duration !== 'Any duration' || availability !== 'Any availability';

  const resetFilters = () => {
    setQuery('');
    setCategory('All equipment');
    setVendor('All vendors');
    setMaxDailyRate(500);
    setDuration('Any duration');
    setAvailability('Any availability');
    setSort('popular');
  };

  return (
    <main className="min-h-screen bg-[var(--color-gray-50)] pb-14 pt-4 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-1.5 text-xs text-gray-500">
            <li><Link to="/" className="transition-colors hover:text-[var(--color-primary)]">Home</Link></li>
            <li aria-hidden="true">›</li>
            <li className="font-semibold text-gray-900" aria-current="page">Equipment Rental</li>
          </ol>
        </nav>

        <section className="relative isolate mb-7 min-h-[260px] overflow-hidden rounded-[26px] border border-blue-100 bg-[#E8F2FF] shadow-[0_12px_35px_rgba(26,86,219,0.12)] sm:min-h-[300px]">
          <img
            src="/images/admin/rentals.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C3C9C] via-[#1454C8]/95 to-[#1A56DB]/10 sm:to-transparent" />
          <div className="relative flex min-h-[260px] items-center px-5 py-8 sm:min-h-[300px] sm:px-9 lg:px-12">
            <div className="max-w-xl text-white">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-100 sm:text-xs">
                FLEXIBLE EQUIPMENT ACCESS
              </p>
              <h1 className="mt-2 max-w-lg font-[var(--font-heading)] text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                Medical Equipment Rental Made Easy
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-50 sm:text-base">
                Find reliable equipment from local partners, choose the dates you need, and see every cost before you book.
              </p>
              <a
                href="#equipment-catalog"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#164EB7] shadow-sm transition hover:bg-blue-50"
              >
                Explore equipment
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14m-7-7 7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </section>

        <section id="equipment-catalog" aria-labelledby="equipment-title" className="scroll-mt-24">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">Browse by need</p>
              <h2 id="equipment-title" className="mt-1 font-[var(--font-heading)] text-xl font-extrabold text-gray-900 sm:text-2xl">
                Equipment available to rent
              </h2>
              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                Daily, weekly, and monthly pricing with a separately listed 100% refundable deposit.
              </p>
            </div>
            <Link to="/account/rentals" className="text-xs font-bold text-[var(--color-primary)] hover:underline">
              View My Rentals
            </Link>
          </div>

          <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" aria-label="Equipment categories">
                {CATEGORY_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setCategory(option)}
                    aria-pressed={category === option}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      category === option
                        ? 'border-[#1A56DB] bg-[#1A56DB] text-white'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:text-[#1A56DB]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    filtersOpen || hasFilters
                      ? 'border-[#1A56DB] bg-blue-50 text-[#1A56DB]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:text-[#1A56DB]'
                  }`}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 6h16M7 12h10M10 18h4" />
                  </svg>
                  <span>Filters</span>
                  <svg className={`h-3.5 w-3.5 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>

            {filtersOpen && (
              <div className="mt-4 border-t border-gray-100 pt-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.6fr)_repeat(4,minmax(130px,1fr))]">
                  <label className="block text-[11px] font-bold text-gray-600">
                    Search equipment
                    <span className="relative mt-1.5 block">
                      <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" strokeWidth="2" />
                        <path d="m16 16 4 4" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Wheelchair, oxygen..."
                        className="h-10 w-full rounded-xl border border-gray-200 pl-9 pr-3 text-xs outline-none transition focus:border-blue-400"
                      />
                    </span>
                  </label>
                  <label className="block text-[11px] font-bold text-gray-600">
                    Vendor
                    <select value={vendor} onChange={(event) => setVendor(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-blue-400">
                      <option>All vendors</option>
                      {vendors.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </label>
                  <label className="block text-[11px] font-bold text-gray-600">
                    Minimum duration
                    <select value={duration} onChange={(event) => setDuration(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-blue-400">
                      <option>Any duration</option>
                      <option>Under one week</option>
                      <option>One week or more</option>
                    </select>
                  </label>
                  <label className="block text-[11px] font-bold text-gray-600">
                    Availability
                    <select value={availability} onChange={(event) => setAvailability(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-blue-400">
                      <option>Any availability</option>
                      <option>Available now</option>
                      <option>Limited units</option>
                    </select>
                  </label>
                  <label className="block text-[11px] font-bold text-gray-600">
                    Sort by
                    <select value={sort} onChange={(event) => setSort(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-blue-400">
                      <option value="popular">Popularity</option>
                      <option value="rating">Top rated</option>
                      <option value="price-low">Price: low to high</option>
                      <option value="price-high">Price: high to low</option>
                    </select>
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="flex min-w-[220px] items-center gap-3 text-[11px] font-semibold text-gray-600">
                    <span className="whitespace-nowrap">Daily rate up to {`Rs. ${maxDailyRate}`}</span>
                    <input
                      type="range"
                      min="40"
                      max="500"
                      step="10"
                      value={maxDailyRate}
                      onChange={(event) => setMaxDailyRate(Number(event.target.value))}
                      className="w-full accent-[#1A56DB]"
                      aria-label="Maximum daily rental price"
                    />
                  </label>
                  {hasFilters && (
                    <button type="button" onClick={resetFilters} className="text-xs font-bold text-[var(--color-primary)] hover:underline">
                      Clear filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {visibleEquipment.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleEquipment.map((item) => (
                <EquipmentCard key={item.id} item={item} className="!w-full h-full" showSecondaryAction />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-12 text-center">
              <h3 className="font-[var(--font-heading)] text-base font-extrabold text-gray-900">No matching equipment</h3>
              <p className="mt-1 text-sm text-gray-500">Try another search or clear some filters.</p>
              <button type="button" onClick={resetFilters} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-bold text-white">
                Clear filters
              </button>
            </div>
          )}

          {!visibleEquipment.length && null}
        </section>

        <section className="mt-10 rounded-2xl border border-blue-100 bg-[#EDF5FF] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
          <div>
            <h2 className="font-[var(--font-heading)] text-base font-extrabold text-[#12366E]">Clear pricing, no surprises</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Your rental fee, delivery charge, and fully refundable security deposit are shown separately before you confirm.
            </p>
          </div>
          <Link to="/account/rentals" className="mt-4 inline-flex shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[var(--color-primary)] shadow-xs sm:mt-0">
            Manage a rental
          </Link>
        </section>
      </div>
    </main>
  );
}
