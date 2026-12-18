import { useMemo, useState } from 'react';
import {
  AD_TYPES,
  getAvailablePlacements,
  getTodayDemoDate,
  reviewDemoCampaign,
  updateDemoPricing,
} from '../../utils/advertisingStore.js';
import { useAdvertisingState } from '../../context/useAdvertisingState.js';
import {
  formatAdDate,
  formatNpr,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../../utils/advertisingFormat.js';
import {
  DemoModeNotice,
  EmptyState,
  Panel,
  StatCard,
  StatusPill,
} from '../../components/workspace/AdvertisingUi.jsx';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'requests', label: 'Advertisement requests' },
  { id: 'placements', label: 'Placements & schedule' },
  { id: 'pricing', label: 'Pricing management' },
  { id: 'analytics', label: 'Analytics' },
];

function placementTitle(campaign) {
  return campaign.type === AD_TYPES.SPOTLIGHT ? `Spotlight position ${campaign.placementNumber}` : 'Featured Product position';
}

function SlotCard({ type, number, campaigns, onSelect }) {
  const now = getTodayDemoDate();
  const slotCampaigns = campaigns
    .filter((campaign) => campaign.type === type
      && Number(campaign.placementNumber) === number
      && campaign.paymentStatus === 'Paid'
      && ['Pending Approval', 'Approved', 'Scheduled', 'Active', 'Paused'].includes(campaign.status))
    .sort((first, second) => first.startDate.localeCompare(second.startDate));
  const current = slotCampaigns.find((campaign) => campaign.startDate <= now && campaign.endDate >= now && campaign.status === 'Active');
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-2">
        <div><p className="text-[9px] font-extrabold uppercase tracking-wider text-[#1A56DB]">{type === AD_TYPES.SPOTLIGHT ? 'Spotlight' : 'Featured Product'}</p><h3 className="mt-1 text-sm font-extrabold text-[#0C2D7F] dark:text-white">{type === AD_TYPES.SPOTLIGHT ? `Position ${number}` : 'Single position'}</h3></div>
        <StatusPill status={current?.status || (slotCampaigns.length ? 'Upcoming' : 'Available')} />
      </div>
      {current ? (
        <button type="button" className="mt-3 block w-full rounded-xl bg-blue-50 p-3 text-left hover:bg-blue-100 dark:bg-blue-950/30 dark:hover:bg-blue-950/50" onClick={() => onSelect(current.id)}>
          <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{current.product.name}</p>
          <p className="mt-1 text-[10px] text-slate-500">{current.vendorName} · {formatAdDate(current.startDate)}–{formatAdDate(current.endDate)}</p>
        </button>
      ) : <p className="mt-3 rounded-xl bg-slate-50 p-3 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">No live campaign assigned for today.</p>}
      <div className="mt-3 space-y-2">
        {slotCampaigns.filter((campaign) => campaign.id !== current?.id).slice(0, 3).map((campaign) => (
          <button key={campaign.id} type="button" className="flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-2 text-left dark:border-slate-800" onClick={() => onSelect(campaign.id)}>
            <span className="min-w-0"><span className="block truncate text-[10px] font-semibold text-slate-700 dark:text-slate-300">{campaign.vendorName}</span><span className="mt-0.5 block text-[9px] text-slate-500">{formatAdDate(campaign.startDate)}–{formatAdDate(campaign.endDate)}</span></span>
            <StatusPill status={campaign.status} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-[9px] text-slate-400">{slotCampaigns.length} reservation{slotCampaigns.length === 1 ? '' : 's'} in the demo schedule</p>
    </article>
  );
}

export default function AdminAdvertisingPage() {
  const { state, commit } = useAdvertisingState();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedId, setSelectedId] = useState('');
  const [selectedCampaignPlacement, setSelectedCampaignPlacement] = useState(1);
  const [reviewStartDate, setReviewStartDate] = useState('');
  const [reviewEndDate, setReviewEndDate] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [notice, setNotice] = useState('');
  const [spotlightRate, setSpotlightRate] = useState(String(state.pricing.spotlightDailyRate));
  const [featuredRate, setFeaturedRate] = useState(String(state.pricing.featuredDailyRate));
  const [minimumDays, setMinimumDays] = useState(String(state.pricing.minimumDays));
  const [maximumDays, setMaximumDays] = useState(String(state.pricing.maximumDays));

  const campaigns = state.campaigns;
  const selectedCampaign = campaigns.find((campaign) => campaign.id === selectedId) || null;
  const pendingRequests = useMemo(() => campaigns
    .filter((campaign) => ['Pending Payment', 'Pending Approval'].includes(campaign.status))
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt)), [campaigns]);
  const pendingCount = campaigns.filter((campaign) => campaign.status === 'Pending Approval').length;
  const activeCount = campaigns.filter((campaign) => campaign.status === 'Active').length;
  const scheduledCount = campaigns.filter((campaign) => campaign.status === 'Scheduled').length;
  const rejectedCount = campaigns.filter((campaign) => campaign.status === 'Rejected').length;
  const expiredCount = campaigns.filter((campaign) => campaign.status === 'Expired').length;
  const revenue = campaigns.filter((campaign) => ['Paid', 'Refund review'].includes(campaign.paymentStatus))
    .reduce((total, campaign) => total + Number(campaign.price || 0), 0);
  const impressions = campaigns.reduce((total, campaign) => total + Number(campaign.impressions || 0), 0);
  const clicks = campaigns.reduce((total, campaign) => total + Number(campaign.clicks || 0), 0);
  const spendByVendor = useMemo(() => {
    const totals = new Map();
    campaigns.filter((campaign) => ['Paid', 'Refund review'].includes(campaign.paymentStatus)).forEach((campaign) => {
      totals.set(campaign.vendorName, (totals.get(campaign.vendorName) || 0) + Number(campaign.price || 0));
    });
    return [...totals].sort((first, second) => second[1] - first[1]);
  }, [campaigns]);
  const revenueByPlacement = useMemo(() => {
    const totals = new Map();
    campaigns.filter((campaign) => ['Paid', 'Refund review'].includes(campaign.paymentStatus)).forEach((campaign) => {
      const placement = campaign.type === AD_TYPES.SPOTLIGHT ? `Spotlight ${campaign.placementNumber}` : 'Featured Product';
      totals.set(placement, (totals.get(placement) || 0) + Number(campaign.price || 0));
    });
    return [...totals].sort((first, second) => second[1] - first[1]);
  }, [campaigns]);
  const revenueByMonth = useMemo(() => {
    const totals = new Map();
    campaigns.filter((campaign) => ['Paid', 'Refund review'].includes(campaign.paymentStatus)).forEach((campaign) => {
      const month = (campaign.paidAt || campaign.createdAt || '').slice(0, 7) || 'Unknown';
      totals.set(month, (totals.get(month) || 0) + Number(campaign.price || 0));
    });
    return [...totals].sort((first, second) => first[0].localeCompare(second[0]));
  }, [campaigns]);
  const reviewDates = selectedCampaign
    ? { startDate: reviewStartDate || selectedCampaign.startDate, endDate: reviewEndDate || selectedCampaign.endDate }
    : { startDate: '', endDate: '' };
  const reviewPositions = selectedCampaign
    ? getAvailablePlacements(state.campaigns, selectedCampaign.type, reviewDates.startDate, reviewDates.endDate, selectedCampaign.id)
    : [];
  const reviewPosition = reviewPositions.includes(Number(selectedCampaignPlacement))
    ? Number(selectedCampaignPlacement)
    : reviewPositions.includes(Number(selectedCampaign?.placementNumber))
      ? Number(selectedCampaign.placementNumber)
      : reviewPositions[0] || '';

  const showCampaign = (campaignId) => {
    const campaign = campaigns.find((item) => item.id === campaignId);
    setSelectedId(campaignId);
    setSelectedCampaignPlacement(campaign?.placementNumber || 1);
    setReviewStartDate(campaign?.startDate || '');
    setReviewEndDate(campaign?.endDate || '');
    setRejectionReason('');
  };

  const runReview = (action, options = {}) => {
    if (!selectedCampaign) return;
    const result = reviewDemoCampaign(state, selectedCampaign.id, action, options);
    if (result.ok) {
      commit(result.state);
      setNotice(action === 'approve' ? `${selectedCampaign.id} approved and ${result.campaign.status.toLowerCase()}.` : `Campaign ${action === 'reject' ? 'rejected' : action === 'terminate' ? 'terminated' : `${action}d`}.`);
      setSelectedId(result.campaign.id);
      setRejectionReason('');
    } else {
      setNotice(result.error);
    }
  };

  const savePricing = (event) => {
    event.preventDefault();
    const result = updateDemoPricing(state, {
      spotlightDailyRate: spotlightRate,
      featuredDailyRate: featuredRate,
      minimumDays,
      maximumDays,
    });
    if (!result.ok) {
      setNotice(result.error);
      return;
    }
    commit(result.state);
    setNotice('Demo campaign pricing updated. New requests use these configured rates.');
  };

  const handleLifecycleAction = (campaign, action) => {
    const result = reviewDemoCampaign(state, campaign.id, action);
    if (result.ok) commit(result.state);
    setNotice(result.error || `${campaign.id} ${action === 'terminate' ? 'terminated' : `${action}d`}.`);
  };

  return (
    <div className="space-y-5 animate-[workspace-in_.24s_ease-out]">
      <header className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-[#08245F] via-[#1043A8] to-[#1A56DB] px-5 py-6 text-white shadow-[0_10px_30px_rgba(12,60,156,0.18)] sm:px-8 sm:py-8">
        <span aria-hidden="true" className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[28px] border-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl"><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-200">Platform growth</p><h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">Advertisement Management</h1><p className="mt-2 text-xs leading-5 text-blue-100 sm:text-sm">Review sponsored campaigns, manage five independent homepage positions, and track demo performance.</p></div>
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-50">Admin controls</span>
        </div>
      </header>

      <DemoModeNotice />

      <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" aria-label="Advertisement management sections">
        {TABS.map((tab) => <button key={tab.id} type="button" onClick={() => { setNotice(''); setActiveTab(tab.id); }} aria-current={activeTab === tab.id ? 'page' : undefined} className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition ${activeTab === tab.id ? 'bg-[#1A56DB] text-white shadow-sm' : 'text-slate-600 hover:bg-blue-50 hover:text-[#1A56DB] dark:text-slate-300 dark:hover:bg-slate-800'}`}>{tab.label}</button>)}
      </nav>

      {notice && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">{notice}</p>}

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total campaigns" value={campaigns.length} caption="All demo campaign statuses" />
            <StatCard label="Pending requests" value={pendingCount} caption={`${campaigns.filter((campaign) => campaign.status === 'Pending Payment').length} awaiting demo payment`} tone="text-amber-600" />
            <StatCard label="Active ads" value={activeCount} caption="Paid, approved and in date range" tone="text-emerald-600" />
            <StatCard label="Scheduled" value={scheduledCount} caption="Approved for future dates" tone="text-violet-600" />
            <StatCard label="Rejected" value={rejectedCount} caption="Reason shown to vendor" tone="text-rose-600" />
            <StatCard label="Expired" value={expiredCount} caption="Slots released in the demo schedule" tone="text-slate-600" />
            <StatCard label="Ad revenue" value={formatNpr(revenue)} caption="Recorded demo payments" tone="text-[#0C2D7F]" />
            <StatCard label="Impressions / clicks" value={`${impressions.toLocaleString()} / ${clicks.toLocaleString()}`} caption={`${impressions ? ((clicks / impressions) * 100).toFixed(1) : '0.0'}% demo CTR`} tone="text-sky-700" />
          </section>
          <Panel title="Placement snapshot" description="Five fixed slots are managed independently.">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4].map((number) => <SlotCard key={`spotlight-${number}`} type={AD_TYPES.SPOTLIGHT} number={number} campaigns={campaigns} onSelect={(id) => { showCampaign(id); setActiveTab('requests'); }} />)}
              <SlotCard type={AD_TYPES.FEATURED} number={1} campaigns={campaigns} onSelect={(id) => { showCampaign(id); setActiveTab('requests'); }} />
            </div>
          </Panel>
          <Panel title="Requests requiring attention" description="A campaign must have a successful demo payment before approval.">
            {pendingRequests.length ? <div className="space-y-2">{pendingRequests.slice(0, 4).map((campaign) => <button key={campaign.id} type="button" className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-blue-200 dark:border-slate-800" onClick={() => { showCampaign(campaign.id); setActiveTab('requests'); }}><span><span className="block text-xs font-bold text-slate-800 dark:text-white">{campaign.product.name} · {campaign.vendorName}</span><span className="mt-1 block text-[10px] text-slate-500">{campaign.id} · {placementTitle(campaign)} · {formatNpr(campaign.price)}</span></span><StatusPill status={campaign.paymentStatus} /></button>)}</div> : <EmptyState title="No requests to review" description="Paid campaign requests from vendors will appear here." />}
          </Panel>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
          <Panel title="Advertisement requests" description="Review product, vendor, placement, schedule and payment status before approval.">
            {pendingRequests.length ? <div className="space-y-2">{pendingRequests.map((campaign) => <button key={campaign.id} type="button" onClick={() => showCampaign(campaign.id)} className={`w-full rounded-xl border p-3 text-left transition ${selectedId === campaign.id ? 'border-[#1A56DB] bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 hover:border-blue-200 dark:border-slate-700'}`}><div className="flex items-start justify-between gap-2"><span className="min-w-0"><span className="block truncate text-xs font-extrabold text-slate-900 dark:text-white">{campaign.product.name}</span><span className="mt-1 block text-[10px] text-slate-500">{campaign.vendorName} · {campaign.id}</span></span><StatusPill status={campaign.status} /></div><div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-slate-500"><span>{placementTitle(campaign)}</span><span>{formatAdDate(campaign.startDate)}–{formatAdDate(campaign.endDate)}</span><span>{formatNpr(campaign.price)}</span><span>{campaign.paymentStatus}</span></div></button>)}</div> : <EmptyState title="No requests" description="New vendor submissions will appear here after they are saved." />}
          </Panel>

          <Panel title="Campaign review" description="Select a request to preview the sponsored placement and review its status.">
            {selectedCampaign ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><img src={selectedCampaign.product.image} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-white object-contain" /><div className="min-w-0"><p className="text-xs font-extrabold text-slate-900 dark:text-white">{selectedCampaign.headline}</p><p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">{selectedCampaign.promotionalContent}</p><p className="mt-1 text-[9px] font-semibold text-[#1A56DB]">Sponsored · {selectedCampaign.product.name}</p></div></div>
                <dl className="grid grid-cols-2 gap-3 text-[10px]"><div><dt className="text-slate-500">Vendor</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{selectedCampaign.vendorName}</dd></div><div><dt className="text-slate-500">Placement</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{placementTitle(selectedCampaign)}</dd></div><div><dt className="text-slate-500">Requested dates</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{formatAdDate(selectedCampaign.startDate)}–{formatAdDate(selectedCampaign.endDate)} · {selectedCampaign.days} days</dd></div><div><dt className="text-slate-500">Price / payment</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{formatNpr(selectedCampaign.price)} · {selectedCampaign.paymentStatus}</dd></div><div className="col-span-2"><dt className="text-slate-500">Demo transaction reference</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{selectedCampaign.transactionReference || 'No completed demo payment'}</dd></div></dl>
                {selectedCampaign.status === 'Pending Approval' && selectedCampaign.paymentStatus === 'Paid' ? (
                  <>
                    <div className="rounded-xl border border-blue-100 p-3 dark:border-slate-700">
                      <p className="text-[10px] font-extrabold text-slate-700 dark:text-slate-200">Assign an available position and confirm schedule</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Start date<input className={inputClass} type="date" min={getTodayDemoDate()} value={reviewDates.startDate} onChange={(event) => setReviewStartDate(event.target.value)} /></label>
                        <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-300">End date<input className={inputClass} type="date" min={reviewDates.startDate || getTodayDemoDate()} value={reviewDates.endDate} onChange={(event) => setReviewEndDate(event.target.value)} /></label>
                      </div>
                      <label className="mt-3 block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Available position<select className={inputClass} value={reviewPosition} onChange={(event) => setSelectedCampaignPlacement(Number(event.target.value))}>
                        {reviewPositions.map((position) => <option key={position} value={position}>{selectedCampaign.type === AD_TYPES.SPOTLIGHT ? `Spotlight position ${position}` : 'Featured Product position'}</option>)}
                      </select></label>
                      <p className="mt-1 text-[9px] text-slate-500">The paid duration and price must stay unchanged when suggesting different dates or positions.</p>
                    </div>
                    <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-300">Rejection reason<textarea className={textareaClass} value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} placeholder="Required only when rejecting." /></label>
                    <div className="flex flex-wrap gap-2"><button type="button" className={primaryButtonClass} disabled={!reviewPositions.length} onClick={() => runReview('approve', { placementNumber: Number(reviewPosition), ...reviewDates })}>Approve &amp; schedule</button><button type="button" className="rounded-xl border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50" onClick={() => runReview('reject', { reason: rejectionReason })}>Reject request</button></div>
                  </>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-950">This campaign is not ready for approval. Confirm successful demo payment first. Approval controls remain unavailable.</div>
                )}
              </div>
            ) : <EmptyState title="Select a request" description="Campaign details and review actions will appear here." />}
          </Panel>
        </div>
      )}

      {activeTab === 'placements' && <Panel title="Placement inventory and schedule" description="Spotlight positions are independent; Featured Product has one exclusive position."><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4].map((number) => <SlotCard key={`schedule-${number}`} type={AD_TYPES.SPOTLIGHT} number={number} campaigns={campaigns} onSelect={(id) => { showCampaign(id); setActiveTab('requests'); }} />)}<SlotCard type={AD_TYPES.FEATURED} number={1} campaigns={campaigns} onSelect={(id) => { showCampaign(id); setActiveTab('requests'); }} /></div><div className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-[10px] leading-5 text-blue-900">Paid pending approvals, scheduled, active, and paused campaigns reserve their date range in this demo. Rejected, cancelled, and expired campaigns release it.</div></Panel>}

      {activeTab === 'pricing' && <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]"><Panel title="Advertisement pricing" description="Rates apply to new requests only; existing paid campaign prices are preserved."><form className="space-y-3" onSubmit={savePricing}><label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">Spotlight Ads · daily rate (NPR)<input className={inputClass} type="number" min="0" step="1" value={spotlightRate} onChange={(event) => setSpotlightRate(event.target.value)} required /></label><label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">Featured Product Advertisement · daily rate (NPR)<input className={inputClass} type="number" min="0" step="1" value={featuredRate} onChange={(event) => setFeaturedRate(event.target.value)} required /></label><div className="grid gap-3 sm:grid-cols-2"><label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">Minimum duration (days)<input className={inputClass} type="number" min="1" step="1" value={minimumDays} onChange={(event) => setMinimumDays(event.target.value)} required /></label><label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">Maximum duration (days)<input className={inputClass} type="number" min="1" step="1" value={maximumDays} onChange={(event) => setMaximumDays(event.target.value)} required /></label></div><button type="submit" className={primaryButtonClass}>Save demo pricing</button></form></Panel><Panel title="Pricing notes" description="This browser prototype uses editable sample rates."><div className="space-y-3 text-[11px] leading-5 text-slate-600 dark:text-slate-300"><p><strong className="text-slate-900 dark:text-white">Spotlight:</strong> {formatNpr(state.pricing.spotlightDailyRate)} × campaign days, for any of the four positions.</p><p><strong className="text-slate-900 dark:text-white">Featured Product:</strong> {formatNpr(state.pricing.featuredDailyRate)} × campaign days, for the single placement.</p><p>The stored values are demo defaults, not production prices. Configure real prices on the backend when it is implemented.</p></div></Panel></div>}

      {activeTab === 'analytics' && <div className="space-y-4"><section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Impressions" value={impressions.toLocaleString()} caption="Homepage campaign views" /><StatCard label="Clicks" value={clicks.toLocaleString()} caption="Sponsored CTA clicks" tone="text-sky-700" /><StatCard label="Click-through rate" value={`${impressions ? ((clicks / impressions) * 100).toFixed(2) : '0.00'}%`} caption="Clicks ÷ impressions" tone="text-teal-700" /><StatCard label="Advertising revenue" value={formatNpr(revenue)} caption="Successful demo payments" tone="text-[#0C2D7F]" /></section><Panel title="Campaign performance" description="Campaign and vendor engagement stored in this browser.">{campaigns.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-[11px]"><thead className="bg-blue-50 text-[9px] uppercase tracking-wider text-blue-900"><tr>{['Campaign', 'Vendor', 'Placement', 'Spend', 'Impressions', 'Clicks', 'CTR', 'Status'].map((heading) => <th key={heading} className="px-3 py-3 font-extrabold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{campaigns.map((campaign) => <tr key={campaign.id}><td className="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200">{campaign.headline || campaign.product.name}</td><td className="px-3 py-3">{campaign.vendorName}</td><td className="px-3 py-3">{placementTitle(campaign)}</td><td className="px-3 py-3">{formatNpr(campaign.price)}</td><td className="px-3 py-3">{campaign.impressions || 0}</td><td className="px-3 py-3">{campaign.clicks || 0}</td><td className="px-3 py-3">{campaign.impressions ? `${((campaign.clicks / campaign.impressions) * 100).toFixed(1)}%` : '0.0%'}</td><td className="px-3 py-3"><StatusPill status={campaign.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No analytics yet" description="Campaign statistics will appear here after approved demo ads receive views or clicks." />}</Panel></div>}

      {activeTab === 'analytics' && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Vendor-wise expenditure" description="Campaign spend grouped by vendor.">
            {spendByVendor.length ? <div className="space-y-3">{spendByVendor.map(([vendorName, amount]) => <div key={vendorName} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800"><span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{vendorName}</span><span className="shrink-0 text-[11px] font-extrabold text-[#0C2D7F] dark:text-white">{formatNpr(amount)}</span></div>)}</div> : <EmptyState title="No advertising spend yet" description="Completed demo payments will be grouped by vendor here." />}
          </Panel>
          <Panel title="Revenue by placement" description="Paid campaign totals across each ad position.">
            {revenueByPlacement.length ? <div className="space-y-3">{revenueByPlacement.map(([placement, amount]) => <div key={placement} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800"><span className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">{placement}</span><span className="shrink-0 text-[11px] font-extrabold text-[#0C2D7F] dark:text-white">{formatNpr(amount)}</span></div>)}</div> : <EmptyState title="No placement revenue yet" description="Revenue totals will be grouped by placement after a demo payment." />}
          </Panel>
          <Panel title="Revenue over time" description="Monthly demo payment totals, grouped by the payment date.">
            {revenueByMonth.length ? <div className="space-y-3">{revenueByMonth.map(([month, amount]) => <div key={month}><div className="flex justify-between gap-2 text-[10px]"><span className="font-semibold text-slate-600 dark:text-slate-300">{month}</span><span className="font-extrabold text-[#0C2D7F] dark:text-white">{formatNpr(amount)}</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-blue-50 dark:bg-slate-800"><div className="h-full rounded-full bg-[#1A56DB]" style={{ width: `${Math.min(100, (amount / Math.max(...revenueByMonth.map(([, value]) => value))) * 100)}%` }} /></div></div>)}</div> : <EmptyState title="No revenue timeline" description="Monthly revenue will appear here after a demo payment." />}
          </Panel>
        </div>
      )}

      {activeTab === 'overview' && campaigns.some((campaign) => ['Active', 'Scheduled', 'Paused'].includes(campaign.status)) && (
        <Panel title="Campaign actions" description="Admin can pause, resume, or terminate approved campaign placements.">
          <div className="space-y-2">{campaigns.filter((campaign) => ['Active', 'Scheduled', 'Paused'].includes(campaign.status)).map((campaign) => <article key={campaign.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"><div><p className="text-xs font-bold text-slate-800 dark:text-white">{campaign.product.name} · {campaign.vendorName}</p><p className="mt-1 text-[10px] text-slate-500">{placementTitle(campaign)} · {campaign.status}</p></div><div className="flex gap-2">{campaign.status === 'Paused' ? <button type="button" className={secondaryButtonClass} onClick={() => handleLifecycleAction(campaign, 'resume')}>Resume</button> : <button type="button" className={secondaryButtonClass} onClick={() => handleLifecycleAction(campaign, 'pause')}>Pause</button>}<button type="button" className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50" onClick={() => handleLifecycleAction(campaign, 'terminate')}>Terminate</button></div></article>)}</div>
        </Panel>
      )}
    </div>
  );
}