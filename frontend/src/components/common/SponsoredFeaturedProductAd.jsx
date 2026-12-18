import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdvertisingState } from '../../context/useAdvertisingState.js';
import { AD_TYPES, getActiveDemoCampaigns } from '../../utils/advertisingStore.js';
import { formatNpr } from '../../utils/advertisingFormat.js';

export default function SponsoredFeaturedProductAd() {
  const { state, recordEvent } = useAdvertisingState();
  const campaign = getActiveDemoCampaigns(state, AD_TYPES.FEATURED)[0] || null;
  const campaignId = campaign?.id || '';

  useEffect(() => {
    if (campaignId) recordEvent(campaignId, 'impression');
  }, [campaignId, recordEvent]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8" aria-label="Featured sponsored product">
      {campaign ? (
        <article className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
          <div className="grid md:grid-cols-2">
            <div className="relative flex min-h-64 items-center justify-center bg-gradient-to-br from-blue-50 to-[#E8F0FF] p-7 sm:p-10">
              <img src={campaign.product.image} alt={campaign.product.name} className="max-h-72 max-w-full object-contain" loading="lazy" />
              <span className="absolute left-4 top-4 rounded-full bg-[#1A56DB] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-white">Sponsored</span>
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Featured Product Advertisement · {campaign.vendorName}</p>
              <h2 className="mt-3 font-[var(--font-heading)] text-2xl font-extrabold leading-tight text-[#0C2D7F] sm:text-3xl">{campaign.headline || campaign.product.name}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{campaign.promotionalContent}</p>
              <p className="mt-4 text-xs font-bold text-slate-700">{campaign.product.name} · {formatNpr(campaign.product.price)}</p>
              <Link to={campaign.product.href} onClick={() => recordEvent(campaign.id, 'click')} className="mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-[#1A56DB] px-5 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2">
                {campaign.ctaLabel || 'Shop now'} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </article>
      ) : (
        <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50/60 px-5 py-7 text-center">
          <p className="text-xs font-extrabold text-[#0C2D7F]">Featured Product advertisement</p>
          <p className="mt-1 text-[10px] text-slate-600">A single approved and paid campaign will appear here during its scheduled dates.</p>
        </div>
      )}
    </section>
  );
}