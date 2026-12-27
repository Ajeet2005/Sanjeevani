/*
 * OffersPage.jsx — Sanjeevani Offers & Promotions (/offers)
 * Features:
 * - Wide healthcare promotion hero with the supplied banner artwork
 * - Search & category filtering (All Offers, Product Discounts, Promo Codes, Free Delivery, Premium Offers)
 * - Featured promotional campaigns with terms and validity
 * - Ticket-style Promo Code cards with barcode stubs
 * - Sanjeevani Plus Exclusive Offers section with membership gating
 * - Expired / Unavailable offers state & empty filter state
 */
import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FEATURED_OFFERS,
  OFFER_FILTER_TABS,
  PREMIUM_OFFERS,
  PROMO_CODES,
} from '../../data/offersData.js';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import PromoCodeBarcode from '../../components/common/PromoCodeBarcode.jsx';
import {
  formatValidDate,
  isOfferExpired,
  isPremiumSubscriber,
  isPromoUsageExhausted,
} from '../../utils/promoEngine.js';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';

export default function OffersPage() {
  const { subscription } = useAccount();
  const { formatPrice } = useCurrency();

  const isPlusMember = isPremiumSubscriber(subscription);

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTermsId, setExpandedTermsId] = useState(null);
  const [showExpired, setShowExpired] = useState(true);

  const activePromoCodes = useMemo(
    () => PROMO_CODES.filter((p) => !isOfferExpired(p.validUntil) && !isPromoUsageExhausted(p)),
    [],
  );
  const expiredPromoCodes = useMemo(
    () => PROMO_CODES.filter((p) => isOfferExpired(p.validUntil) || isPromoUsageExhausted(p)),
    [],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = useCallback((item) => {
    if (!normalizedQuery) return true;
    const text = [
      item.title,
      item.subtitle,
      item.description,
      item.code,
      item.promoCode,
      item.vendorName,
      ...(item.eligibleCategories || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return text.includes(normalizedQuery);
  }, [normalizedQuery]);

  const filteredFeatured = useMemo(() => {
    if (activeTab === 'promo-codes' || activeTab === 'premium') return [];
    return FEATURED_OFFERS.filter((offer) => {
      const tabMatch = activeTab === 'all' || offer.filterGroup === activeTab;
      return tabMatch && matchesSearch(offer);
    });
  }, [activeTab, matchesSearch]);

  const filteredPromoCodes = useMemo(() => {
    if (activeTab === 'product-discounts') return [];
    return activePromoCodes.filter((promo) => {
      const tabMatch =
        activeTab === 'all' ||
        activeTab === 'promo-codes' ||
        promo.filterGroup === activeTab;
      return tabMatch && matchesSearch(promo);
    });
  }, [activeTab, activePromoCodes, matchesSearch]);

  const filteredPremium = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'premium') return [];
    return PREMIUM_OFFERS.filter(matchesSearch);
  }, [activeTab, matchesSearch]);

  const totalVisible =
    filteredFeatured.length + filteredPromoCodes.length + filteredPremium.length;

  return (
    <div className="min-h-screen bg-[#F5F7FB] pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* ─── A. Page Header & Search ─── */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A56DB]">
              Sanjeevani Deals & Vouchers
            </p>
            <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Offers & Promotions
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Verified healthcare savings, medical equipment rental discounts, and promo codes from licensed pharmacy partners.
            </p>
          </div>

          <label className="relative w-full md:w-80">
            <span className="sr-only">Search offers and promo codes</span>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search offers, codes, categories..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 shadow-xs outline-none transition focus:border-[#1A56DB]"
            />
          </label>
        </header>

        {/* ─── Featured Healthcare & Equipment Rental Promotion ─── */}
        <section
          aria-label="Featured Healthcare & Equipment Rental Promotion"
          className="relative mt-6 h-[270px] w-full overflow-hidden rounded-3xl bg-[#1357CC] text-white shadow-md"
        >
          <img
            src="/images/offers-promotion-banner.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#064DB5]/45 via-[#064DB5]/20 to-transparent"
          />
          <div className="relative z-10 flex h-full max-w-[62%] flex-col justify-center p-6 sm:p-8 lg:p-10">
            <h2 className="font-[var(--font-heading)] text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
              Save Big on Healthcare &amp; Medical Equipment Rentals
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-50 sm:text-base">
              Get up to <strong className="text-white">20% OFF</strong> home-care equipment rentals and <strong className="text-white">15% OFF</strong> daily medicines
            </p>
          </div>
        </section>

        {/* ─── E. Category Filter Pills ─── */}
        <nav aria-label="Filter offers by category" className="mt-7 flex flex-wrap items-center gap-2">
          {OFFER_FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer sm:text-sm ${
                  active
                    ? 'bg-[#1A56DB] text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#1A56DB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* ─── Empty State ─── */}
        {totalVisible === 0 && (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#1A56DB]">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <h2 className="mt-4 font-[var(--font-heading)] text-lg font-extrabold text-slate-900">
              No matching offers found
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Try clearing your search term or switching back to All Offers to see every active deal.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#1A56DB] px-5 text-xs font-bold text-white transition hover:bg-blue-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </section>
        )}

        {/* ─── B. Featured Offers ─── */}
        {filteredFeatured.length > 0 && (
          <section className="mt-8" aria-labelledby="featured-offers-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="featured-offers-heading" className="font-[var(--font-heading)] text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Featured Campaigns
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Curated healthcare and equipment savings. Promotional discounts do not stack by default.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {filteredFeatured.map((offer) => {
                const termsOpen = expandedTermsId === offer.id;
                return (
                  <article
                    key={offer.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:flex-row"
                  >
                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-44">
                      <img
                        src={offer.image}
                        alt={offer.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                      <span className="absolute left-3 top-3 rounded-lg bg-[#1A56DB] px-2.5 py-1 text-xs font-extrabold text-white shadow-xs">
                        {offer.discountLabel}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1A56DB]">
                            {offer.scope === 'vendor' ? `Vendor · ${offer.vendorName}` : offer.badge}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            Valid till {formatValidDate(offer.validUntil)}
                          </span>
                        </div>

                        <h3 className="mt-2 font-[var(--font-heading)] text-base font-extrabold text-slate-900 sm:text-lg">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {offer.subtitle}
                        </p>

                        {termsOpen && (
                          <ul className="mt-2.5 space-y-1 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
                            {offer.terms.map((term) => (
                              <li key={term} className="flex items-start gap-1.5">
                                <span className="mt-0.5 text-[#1A56DB]">•</span>
                                <span>{term}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedTermsId(termsOpen ? null : offer.id)}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            {termsOpen ? 'Hide T&C' : 'Terms'}
                          </button>
                        </div>

                        <Link
                          to={offer.ctaTo}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1A56DB] px-4 text-xs font-bold text-white transition hover:bg-blue-700"
                        >
                          {offer.ctaLabel}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ─── C. Available Promo Codes (6 Ticket Cards matching References 2–4) ─── */}
        {filteredPromoCodes.length > 0 && (
          <section className="mt-10" aria-labelledby="promo-codes-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="promo-codes-heading" className="font-[var(--font-heading)] text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Available Promo Codes
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Enter a voucher code at checkout. Promo codes require manual entry and do not stack with automatic product discounts.
                </p>
              </div>
              <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-[#1A56DB]">
                {filteredPromoCodes.length} Active Codes
              </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {filteredPromoCodes.map((promo) => {
                const lockedForNonPlus = promo.premiumOnly && !isPlusMember;

                return (
                  <article
                    key={promo.id}
                    className="relative flex min-h-[152px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Left Official Sanjeevani Blue Stub with Ticket Notch */}
                    <div className="relative flex w-28 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[#1A56DB] via-[#174DB7] to-[#123D94] px-3 py-4 text-center text-white sm:w-32">
                      {/* Left edge semicircular ticket notch */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#F5F7FB]"
                      />
                      <span className="font-[var(--font-heading)] text-2xl font-black tracking-tight sm:text-[26px]">
                        {promo.stubValue}
                      </span>
                      <span className="mt-0.5 text-[11px] font-extrabold uppercase tracking-widest text-blue-100">
                        {promo.stubSub}
                      </span>
                      {promo.premiumOnly && (
                        <span className="mt-2 rounded-full bg-amber-300 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-900">
                          Plus Only
                        </span>
                      )}
                    </div>

                    {/* Perforated Divider with Top/Bottom Cutouts */}
                    <div className="relative flex items-center" aria-hidden="true">
                      <span className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-[#F5F7FB]" />
                      <div className="h-full border-l-2 border-dashed border-slate-200" />
                      <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-[#F5F7FB]" />
                    </div>

                    {/* Middle Voucher Details */}
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900 sm:text-base">
                            {promo.title}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{promo.subtitle}</p>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                          {promo.vendorName} · Min. {formatPrice(promo.minPurchase)} · Exp {formatValidDate(promo.validUntil)}
                        </p>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700">
                            Code: <span className="font-mono text-slate-900">{promo.code}</span>
                          </span>
                        </div>

                        {lockedForNonPlus && (
                          <Link
                            to="/plus"
                            className="inline-flex h-8 items-center rounded-lg bg-amber-100 px-3 text-xs font-extrabold text-amber-900 transition hover:bg-amber-200"
                          >
                            Unlock Plus
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Right Barcode Stub */}
                    <div className="flex items-center border-l border-dashed border-slate-200 bg-slate-50/50">
                      <PromoCodeBarcode code={promo.code} />
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Expired / Unavailable Offers Toggle */}
            {expiredPromoCodes.length > 0 && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setShowExpired((prev) => !prev)}
                  aria-expanded={showExpired}
                  className="rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-700 shadow-xs transition hover:border-red-300 hover:bg-red-50"
                >
                  {showExpired ? 'Hide expired offers ↑' : 'View expired offers ↓'}
                </button>

                {showExpired && (
                  <div id="expired-promo-codes" className="mt-3 grid gap-5 lg:grid-cols-2">
                    {expiredPromoCodes.map((promo) => (
                      <article
                        key={promo.id}
                        aria-label={`${promo.title}, expired offer`}
                        className="relative flex min-h-[152px] w-full overflow-hidden rounded-2xl border border-red-200/80 bg-white shadow-sm"
                      >
                        <div className="relative flex w-28 shrink-0 flex-col items-center justify-center bg-[#D92D2D] px-3 py-4 text-center text-white sm:w-32">
                          <span
                            aria-hidden="true"
                            className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#F5F7FB]"
                          />
                          <span className="font-[var(--font-heading)] text-2xl font-black leading-tight sm:text-[26px]">{promo.stubValue}</span>
                          <span className="mt-0.5 text-lg font-black leading-none">OFF</span>
                          <span className="mt-0.5 text-[11px] font-extrabold uppercase tracking-widest text-red-100">
                            {promo.code.replace(/\d+$/, '')}
                          </span>
                        </div>

                        <div className="relative flex items-center" aria-hidden="true">
                          <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-red-200/80 bg-[#F5F7FB]" />
                          <div className="h-full border-l-2 border-dashed border-red-200" />
                          <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full border border-red-200/80 bg-[#F5F7FB]" />
                        </div>

                        <div className="min-w-0 flex-1 p-4 sm:p-5">
                          <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-800 sm:text-base">
                            {promo.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">{promo.subtitle}</p>
                          <div className="mt-3.5 flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700">
                              Code: <span className="font-mono text-slate-900">{promo.code}</span>
                            </span>
                          </div>
                        </div>

                        <span className="pointer-events-none absolute right-8 top-1/2 z-10 -translate-y-1/2 -rotate-12 border-[3px] border-red-600/90 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-red-600/90">
                          Expired
                        </span>

                        <div className="flex shrink-0 items-center border-l border-dashed border-slate-300 bg-slate-50/70">
                          <PromoCodeBarcode code={promo.code} />
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ─── D. Premium Exclusive Offers (Sanjeevani Plus) ─── */}
        {filteredPremium.length > 0 && (
          <section
            className="mt-10 rounded-3xl border border-blue-200/80 bg-gradient-to-br from-[#0F2F76] via-[#174DB7] to-[#1A56DB] p-6 text-white shadow-md sm:p-8"
            aria-labelledby="premium-offers-heading"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-950">
                  Sanjeevani Plus Exclusive
                </div>
                <h2 id="premium-offers-heading" className="mt-2.5 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">
                  Member-Only Healthcare Benefits
                </h2>
                <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                  {isPlusMember
                    ? 'Your Sanjeevani Plus membership is active — your exclusive discounts and delivery benefits are unlocked.'
                    : 'These campaigns require an active Sanjeevani Plus subscription. Subscribe to unlock member codes at checkout.'}
                </p>
              </div>

              {!isPlusMember ? (
                <Link
                  to="/plus"
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-white px-5 text-xs font-extrabold text-[#1A56DB] shadow-xs transition hover:bg-blue-50 sm:text-sm"
                >
                  Upgrade to Sanjeevani Plus →
                </Link>
              ) : (
                <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-400/20 px-4 py-2 text-xs font-bold text-emerald-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  Plus Membership Active
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {filteredPremium.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-black text-[#1A56DB]">
                        {item.benefit}
                      </span>
                      <span className="text-[11px] font-medium text-blue-100">
                        Valid till {formatValidDate(item.validUntil)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-[var(--font-heading)] text-base font-extrabold text-white sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-blue-100 sm:text-sm">
                      {item.description}
                    </p>
                    <ul className="mt-3 space-y-1 text-xs text-blue-50">
                      {item.perks.map((perk) => (
                        <li key={perk} className="flex items-center gap-2">
                          <span aria-hidden="true">✓</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-3.5">
                    {item.code ? (
                      isPlusMember ? (
                        <span className="inline-flex h-9 items-center rounded-xl bg-white px-4 text-xs font-extrabold text-[#1A56DB]">
                          Code: {item.code}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-200">
                          Requires Sanjeevani Plus
                        </span>
                      )
                    ) : (
                      <span className="text-xs font-semibold text-blue-100">
                        {isPlusMember ? 'Applied automatically at checkout' : 'Requires Sanjeevani Plus'}
                      </span>
                    )}

                    <Link to="/plus" className="text-xs font-bold text-white hover:underline">
                      Membership details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
