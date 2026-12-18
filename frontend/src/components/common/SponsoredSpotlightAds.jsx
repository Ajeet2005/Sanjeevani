import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAdvertisingState } from '../../context/useAdvertisingState.js';
import { AD_TYPES, getActiveDemoCampaigns } from '../../utils/advertisingStore.js';
import { formatNpr } from '../../utils/advertisingFormat.js';

export default function SponsoredSpotlightAds() {
  const { state, recordEvent } = useAdvertisingState();
  const campaigns = getActiveDemoCampaigns(state, AD_TYPES.SPOTLIGHT);
  const campaignIds = campaigns.map((campaign) => campaign.id).join(',');

  useEffect(() => {
    campaignIds.split(',').filter(Boolean).forEach((campaignId) => recordEvent(campaignId, 'impression'));
  }, [campaignIds, recordEvent]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8" aria-label="Sponsored products">
      <div className="relative overflow-hidden rounded-3xl border border-[#FFE8A3] bg-[#FFF9E6] p-5 shadow-xs sm:p-8">
        <span aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full border-[24px] border-amber-100/70" />
        <div className="relative z-10">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-blue-200 bg-white px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#1A56DB]">Sponsored</span>
            <h2 className="font-[var(--font-heading)] text-xl font-extrabold text-[#10234A] sm:text-2xl">In the Spotlight</h2>
            <p className="w-full text-[11px] text-slate-600 sm:w-auto">Products promoted by Sanjeevani marketplace vendors.</p>
          </div>
          {campaigns.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {campaigns.slice(0, 4).map((campaign) => (
                <article key={campaign.id} className="overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <Link to={campaign.product.href} onClick={() => recordEvent(campaign.id, 'click')} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]">
                    <div className="relative flex h-40 items-center justify-center bg-slate-50 p-4">
                      <img src={campaign.product.image} alt={campaign.product.name} className="h-full max-w-full object-contain" loading="lazy" />
                      <span className="absolute left-2 top-2 rounded-full bg-[#1A56DB] px-2 py-1 text-[8px] font-extrabold uppercase tracking-wider text-white">Sponsored</span>
                    </div>
                    <div className="p-3.5">
                      <p className="line-clamp-1 text-[9px] font-bold uppercase tracking-wider text-[#1A56DB]">{campaign.vendorName}</p>
                      <h3 className="mt-1 line-clamp-2 min-h-9 text-xs font-extrabold text-[#10234A]">{campaign.headline || campaign.product.name}</h3>
                      <p className="mt-1 line-clamp-2 min-h-8 text-[10px] leading-4 text-slate-500">{campaign.promotionalContent}</p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-slate-800">{formatNpr(campaign.product.price)}</span>
                        <span className="rounded-lg bg-[#1A56DB] px-2.5 py-1.5 text-[9px] font-bold text-white">{campaign.ctaLabel || 'Shop now'} →</span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-white/70 px-4 py-7 text-center">
              <p className="text-xs font-bold text-slate-700">No Spotlight advertisements are running right now.</p>
              <p className="mt-1 text-[10px] text-slate-500">Approved and paid vendor campaigns will appear here during their scheduled dates.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}