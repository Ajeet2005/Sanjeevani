import { useMemo, useState } from 'react';
import { useAuth } from '../../context/authStore.js';
import { getDemoVendor } from '../../data/prescriptionVendors.js';
import { getAllCatalogProducts } from '../../data/productCatalog.js';
import {
  AD_TYPES,
  calculateCampaignPrice,
  cancelDemoCampaign,
  createDemoCampaign,
  getTodayDemoDate,
  getAvailablePlacements,
  simulateDemoPayment,
  submitDemoCampaign,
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
  { id: 'create', label: 'Create advertisement' },
  { id: 'campaigns', label: 'My advertisements' },
];

const TYPE_LABELS = {
  [AD_TYPES.SPOTLIGHT]: 'Spotlight Ads',
  [AD_TYPES.FEATURED]: 'Featured Product Advertisement',
};

function DemoPaymentControls({ campaign, onResult }) {
  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
      <p className="text-[11px] font-extrabold text-amber-950">Demo checkout · not Khalti</p>
      <p className="mt-1 text-[10px] leading-4 text-amber-900">Choose an outcome to preview the payment and approval workflow. No money is transferred.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={primaryButtonClass} onClick={() => onResult(campaign, 'success')}>Simulate success</button>
        <button type="button" className={secondaryButtonClass} onClick={() => onResult(campaign, 'failure')}>Simulate failure</button>
        <button type="button" className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50" onClick={() => onResult(campaign, 'cancel')}>Cancel checkout</button>
      </div>
    </div>
  );
}

export default function VendorAdvertisingPage() {
  const { user } = useAuth();
  const vendor = getDemoVendor(user?.identifier);
  const { state, commit } = useAdvertisingState();
  const [activeTab, setActiveTab] = useState('overview');
  const [notice, setNotice] = useState('');
  const [selectedDetails, setSelectedDetails] = useState('');
  const [type, setType] = useState(AD_TYPES.SPOTLIGHT);
  const [productId, setProductId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [placementNumber, setPlacementNumber] = useState(1);
  const [headline, setHeadline] = useState('');
  const [promotionalContent, setPromotionalContent] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Shop now');

  const campaigns = useMemo(
    () => state.campaigns.filter((campaign) => campaign.vendorId === vendor.id)
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt)),
    [state.campaigns, vendor.id],
  );
  const products = useMemo(() => getAllCatalogProducts()
    .filter((product) => product.vendorId === vendor.id
      && product.status !== 'Suspended'
      && (!product.approvalStatus || product.approvalStatus === 'Approved'))
    .map((product) => ({ ...product, approvalStatus: product.approvalStatus || 'Approved' })), [vendor.id]);
  const selectedProduct = products.find((product) => product.id === productId) || products[0] || null;
  const availablePositions = startDate && endDate
    ? getAvailablePlacements(state.campaigns, type, startDate, endDate)
    : [];
  const selectedPlacement = availablePositions.includes(Number(placementNumber))
    ? Number(placementNumber)
    : availablePositions[0] || 0;
  const quote = calculateCampaignPrice(type, startDate, endDate, state.pricing);
  const paidSpend = campaigns.filter((campaign) => ['Paid', 'Refund review'].includes(campaign.paymentStatus))
    .reduce((total, campaign) => total + Number(campaign.price || 0), 0);
  const totalImpressions = campaigns.reduce((total, campaign) => total + Number(campaign.impressions || 0), 0);
  const totalClicks = campaigns.reduce((total, campaign) => total + Number(campaign.clicks || 0), 0);
  const activeCount = campaigns.filter((campaign) => campaign.status === 'Active').length;
  const pendingCount = campaigns.filter((campaign) => campaign.status === 'Pending Approval').length;
  const scheduledCount = campaigns.filter((campaign) => campaign.status === 'Scheduled').length;
  const expiredCount = campaigns.filter((campaign) => campaign.status === 'Expired').length;

  const handleCreate = (event, saveAsDraft = false) => {
    event.preventDefault();
    if (!selectedProduct) {
      setNotice('There are no approved products linked to this demo vendor account.');
      return;
    }
    if (!availablePositions.length) {
      setNotice('No placements are available for those dates. Choose a different date range.');
      return;
    }
    const result = createDemoCampaign(state, {
      vendorId: vendor.id,
      vendorName: vendor.name,
      product: selectedProduct,
      type,
      placementNumber: selectedPlacement,
      startDate,
      endDate,
      headline,
      promotionalContent,
      ctaLabel,
      saveAsDraft,
    });
    if (!result.ok) {
      setNotice(result.error);
      return;
    }
    commit(result.state);
    setNotice(saveAsDraft
      ? `${result.campaign.id} saved as a draft. It does not reserve a placement until demo payment succeeds.`
      : `${result.campaign.id} created. Complete the clearly marked demo checkout to send it for Admin approval.`);
    setSelectedDetails(result.campaign.id);
    setActiveTab('campaigns');
  };

  const handlePayment = (campaign, outcome) => {
    const result = simulateDemoPayment(state, campaign.id, outcome);
    if (result.state) commit(result.state);
    setNotice(result.message || result.error || 'Demo payment state updated.');
  };

  const handleCancel = (campaign) => {
    const result = cancelDemoCampaign(state, campaign.id, vendor.id);
    if (result.ok) commit(result.state);
    setNotice(result.error || 'Campaign cancelled.');
  };

  return (
    <div className="space-y-5 animate-[workspace-in_.24s_ease-out]">
      <header className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-[#08245F] via-[#1043A8] to-[#1A56DB] px-5 py-6 text-white shadow-[0_10px_30px_rgba(12,60,156,0.18)] sm:px-8 sm:py-8">
        <span aria-hidden="true" className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[28px] border-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-200">Vendor growth</p>
            <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">Advertising &amp; Promotions</h1>
            <p className="mt-2 text-xs leading-5 text-blue-100 sm:text-sm">Book a sponsored homepage placement, submit it for review, and follow campaign engagement.</p>
          </div>
          <button type="button" className="rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#1245B8] shadow-sm hover:bg-blue-50" onClick={() => { setNotice(''); setActiveTab('create'); }}>Create advertisement</button>
        </div>
      </header>

      <DemoModeNotice />

      <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900" aria-label="Advertising sections">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" onClick={() => { setNotice(''); setActiveTab(tab.id); }} aria-current={activeTab === tab.id ? 'page' : undefined}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition ${activeTab === tab.id ? 'bg-[#1A56DB] text-white shadow-sm' : 'text-slate-600 hover:bg-blue-50 hover:text-[#1A56DB] dark:text-slate-300 dark:hover:bg-slate-800'}`}>
            {tab.label}
          </button>
        ))}
      </nav>

      {notice && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">{notice}</p>}

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total campaigns" value={campaigns.length} caption="Across all statuses" />
            <StatCard label="Active campaigns" value={activeCount} caption="Approved and in date range" tone="text-emerald-600" />
            <StatCard label="Pending approval" value={pendingCount} caption="Demo payment recorded" tone="text-amber-600" />
            <StatCard label="Scheduled" value={scheduledCount} caption={`${expiredCount} expired`} tone="text-violet-600" />
            <StatCard label="Ad expenditure" value={formatNpr(paidSpend)} caption="Paid demo campaign totals" tone="text-[#0C2D7F]" />
            <StatCard label="Impressions" value={totalImpressions.toLocaleString()} caption="Recorded demo views" tone="text-sky-700" />
            <StatCard label="Clicks" value={totalClicks.toLocaleString()} caption={`${totalImpressions ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0'}% demo CTR`} tone="text-teal-700" />
            <StatCard label="Products eligible" value={products.length} caption="Published products linked to your vendor" tone="text-indigo-700" />
          </section>
          <Panel title="Recent campaigns" description="Monitor payment, approval, scheduling and performance.">
            {campaigns.length ? (
              <div className="space-y-3">
                {campaigns.slice(0, 4).map((campaign) => (
                  <article key={campaign.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-slate-800 dark:text-white">{campaign.headline || campaign.product.name}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{TYPE_LABELS[campaign.type]} · {campaign.type === AD_TYPES.SPOTLIGHT ? `Position ${campaign.placementNumber}` : 'Featured Product'} · {formatAdDate(campaign.startDate)}–{formatAdDate(campaign.endDate)}</p>
                    </div>
                    <div className="flex items-center gap-2"><StatusPill status={campaign.status} /><button type="button" className={secondaryButtonClass} onClick={() => { setSelectedDetails(campaign.id); setActiveTab('campaigns'); }}>Details</button></div>
                  </article>
                ))}
              </div>
            ) : <EmptyState title="No advertisements yet" description="Create a campaign to promote one of your approved products on the Sanjeevani homepage." action={<button type="button" className={primaryButtonClass} onClick={() => setActiveTab('create')}>Create first advertisement</button>} />}
          </Panel>
        </div>
      )}

      {activeTab === 'create' && (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.75fr)]">
          <form onSubmit={handleCreate} className="space-y-4">
            <Panel title="1 · Choose an advertisement placement" description="Select one of the two supported homepage placements.">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { id: AD_TYPES.SPOTLIGHT, title: 'Spotlight Ads', detail: 'One of four sponsored product positions in a row.' },
                  { id: AD_TYPES.FEATURED, title: 'Featured Product', detail: 'The single large sponsored homepage feature.' },
                ].map((option) => (
                  <button key={option.id} type="button" onClick={() => { setType(option.id); setPlacementNumber(1); }} aria-pressed={type === option.id}
                    className={`rounded-xl border p-4 text-left transition ${type === option.id ? 'border-[#1A56DB] bg-blue-50 ring-2 ring-blue-100 dark:bg-blue-950/30' : 'border-slate-200 hover:border-blue-200 dark:border-slate-700'}`}>
                    <span className="text-xs font-extrabold text-[#0C2D7F] dark:text-white">{option.title}</span>
                    <span className="mt-1 block text-[10px] leading-4 text-slate-500 dark:text-slate-400">{option.detail}</span>
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title="2 · Select an approved product" description="Only active catalog products assigned to your demo vendor account are available.">
              {products.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {products.map((product) => (
                    <button key={product.id} type="button" onClick={() => setProductId(product.id)} aria-pressed={selectedProduct?.id === product.id}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-2.5 text-left ${selectedProduct?.id === product.id ? 'border-[#1A56DB] bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                      <img src={product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-slate-50 object-contain" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-bold text-slate-800 dark:text-white">{product.name}</span><span className="mt-1 block text-[10px] text-slate-500">{formatNpr(product.price)}</span></span>
                      <StatusPill status={product.approvalStatus} />
                    </button>
                  ))}
                </div>
              ) : <EmptyState title="No approved products available" description="A product must be published under this vendor account before it can be advertised." />}
            </Panel>

            <Panel title="3 · Choose dates and an available position" description="Dates are inclusive. Availability refreshes against all paid and approved demo campaigns.">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Start date<input className={inputClass} type="date" min={getTodayDemoDate()} value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></label>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">End date<input className={inputClass} type="date" min={startDate || getTodayDemoDate()} value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></label>
              </div>
              <div className="mt-4">
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Available {type === AD_TYPES.SPOTLIGHT ? 'Spotlight positions' : 'Featured position'}</p>
                {!startDate || !endDate ? <p className="mt-2 text-[10px] text-slate-500">Choose campaign dates to check availability.</p>
                  : availablePositions.length ? <div className="mt-2 flex flex-wrap gap-2">{availablePositions.map((position) => <button key={position} type="button" onClick={() => setPlacementNumber(position)} aria-pressed={selectedPlacement === position} className={`rounded-xl border px-3 py-2 text-xs font-bold ${selectedPlacement === position ? 'border-[#1A56DB] bg-[#1A56DB] text-white' : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200'}`}>{type === AD_TYPES.SPOTLIGHT ? `Position ${position}` : 'Featured position'}</button>)}</div>
                    : <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-[10px] font-semibold text-rose-700">No position is available for this date range. Select different dates.</p>}
              </div>
              <p className="mt-4 text-[10px] text-slate-500">Duration: <strong className="text-slate-800 dark:text-slate-200">{quote.days || 0} day{quote.days === 1 ? '' : 's'}</strong> · minimum {state.pricing.minimumDays} · maximum {state.pricing.maximumDays}</p>
            </Panel>

            <Panel title="4 · Add promotional content" description="Keep the copy accurate and related to the selected product.">
              <div className="grid gap-3">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Headline<input className={inputClass} maxLength={70} value={headline} onChange={(event) => setHeadline(event.target.value)} placeholder="e.g. Everyday essentials, delivered" required /></label>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Supporting promotional text<textarea className={textareaClass} maxLength={180} value={promotionalContent} onChange={(event) => setPromotionalContent(event.target.value)} placeholder="Describe the promotion for customers." required /></label>
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Call-to-action label<input className={inputClass} maxLength={24} value={ctaLabel} onChange={(event) => setCtaLabel(event.target.value)} /></label>
              </div>
            </Panel>

            <Panel title="5 · Review the price and submit" description="Demo rates are configured by the Admin and stored in this browser.">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-50 p-4 dark:bg-blue-950/30">
                <div><p className="text-[10px] text-slate-600 dark:text-slate-300">{formatNpr(quote.dailyRate)} per day × {quote.days} day{quote.days === 1 ? '' : 's'}</p><p className="mt-1 text-lg font-extrabold text-[#0C2D7F] dark:text-white">Total {formatNpr(quote.total)}</p></div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={!selectedProduct || !quote.valid || !availablePositions.length} onClick={(event) => handleCreate(event, true)} className={secondaryButtonClass}>Save as draft</button>
                  <button type="submit" disabled={!selectedProduct || !quote.valid || !availablePositions.length} className={primaryButtonClass}>Submit demo campaign request</button>
                </div>
              </div>
              {quote.error && <p className="mt-2 text-[10px] text-rose-700">{quote.error}</p>}
            </Panel>
          </form>

          <aside className="space-y-4 xl:sticky xl:top-4">
            <Panel title="Customer preview" description="Preview only. The ad appears on the homepage only after demo payment and Admin approval.">
              {selectedProduct ? (
                <article className="overflow-hidden rounded-2xl border border-blue-100 bg-white dark:border-slate-700 dark:bg-slate-900">
                  <div className="relative flex h-48 items-center justify-center bg-gradient-to-br from-blue-50 to-white p-5 dark:from-slate-800 dark:to-slate-900">
                    <img src={selectedProduct.image} alt={selectedProduct.name} className="h-full max-w-full object-contain" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#1A56DB] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-white">Sponsored</span>
                  </div>
                  <div className="p-4"><p className="text-[9px] font-bold uppercase tracking-wider text-[#1A56DB]">{type === AD_TYPES.SPOTLIGHT ? `Spotlight · position ${selectedPlacement || '—'}` : 'Featured Product'}</p><h3 className="mt-2 font-[var(--font-heading)] text-base font-extrabold text-[#10234A] dark:text-white">{headline || 'Your advertisement headline'}</h3><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{promotionalContent || 'Your supporting product message will appear here.'}</p><p className="mt-3 text-[11px] font-bold text-slate-700 dark:text-slate-200">{selectedProduct.name} · {formatNpr(selectedProduct.price)}</p><span className="mt-3 inline-flex rounded-lg bg-[#1A56DB] px-3 py-2 text-[10px] font-bold text-white">{ctaLabel || 'Shop now'}</span></div>
                </article>
              ) : <EmptyState title="Choose an approved product" description="A product preview will appear here once one is selected." />}
            </Panel>
            <Panel title="What happens next" description="Every paid request still requires platform review.">
              <ol className="space-y-3 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                <li><strong className="text-[#10234A] dark:text-white">1. Submit and pay in demo mode.</strong> The request stays pending until you choose a simulated outcome.</li>
                <li><strong className="text-[#10234A] dark:text-white">2. Admin review.</strong> Only approved, paid campaigns can be scheduled or displayed.</li>
                <li><strong className="text-[#10234A] dark:text-white">3. Track results.</strong> Views and clicks are demo counters from this browser.</li>
              </ol>
            </Panel>
          </aside>
        </div>
      )}

      {activeTab === 'campaigns' && (
        <Panel title="My advertisements" description="Campaign details, dates, payment/approval state and engagement.">
          {campaigns.length ? (
            <div className="space-y-3">
              {campaigns.map((campaign) => (
                <article key={campaign.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <img src={campaign.product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-slate-50 object-contain" />
                      <div className="min-w-0"><p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">{campaign.headline || campaign.product.name}</p><p className="mt-1 text-[10px] text-slate-500">{campaign.id} · {TYPE_LABELS[campaign.type]} · {campaign.type === AD_TYPES.SPOTLIGHT ? `Position ${campaign.placementNumber}` : 'Featured position'}</p></div>
                    </div>
                    <div className="flex flex-wrap gap-1.5"><StatusPill status={campaign.paymentStatus} /><StatusPill status={campaign.approvalStatus} /><StatusPill status={campaign.status} /></div>
                  </div>
                  <div className="mt-3 grid gap-2 text-[10px] text-slate-600 dark:text-slate-300 sm:grid-cols-4">
                    <p><strong>Dates:</strong> {formatAdDate(campaign.startDate)} – {formatAdDate(campaign.endDate)}</p><p><strong>Duration:</strong> {campaign.days} days</p><p><strong>Cost:</strong> {formatNpr(campaign.price)}</p><p><strong>Performance:</strong> {campaign.impressions || 0} views · {campaign.clicks || 0} clicks</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={secondaryButtonClass} onClick={() => setSelectedDetails(selectedDetails === campaign.id ? '' : campaign.id)}>{selectedDetails === campaign.id ? 'Hide details' : 'Campaign details'}</button>
                    {campaign.status === 'Draft' && <button type="button" className={primaryButtonClass} onClick={() => { const result = submitDemoCampaign(state, campaign.id, vendor.id); if (result.ok) commit(result.state); setNotice(result.error || 'Draft submitted. Complete the demo checkout to continue.'); }}>Submit draft for payment</button>}
                    {['Pending Payment', 'Pending Approval'].includes(campaign.status) && <button type="button" className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50" onClick={() => handleCancel(campaign)}>Cancel request</button>}
                    {['Rejected', 'Cancelled', 'Expired'].includes(campaign.status) && <button type="button" className={secondaryButtonClass} onClick={() => { setProductId(campaign.product.id); setType(campaign.type); setHeadline(campaign.headline); setPromotionalContent(campaign.promotionalContent); setNotice('Campaign details copied into a new request. Choose new dates and confirm current pricing.'); setActiveTab('create'); }}>Create renewal</button>}
                  </div>
                  {selectedDetails === campaign.id && (
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <p><strong>Product:</strong> {campaign.product.name} · {formatNpr(campaign.product.price)}</p><p><strong>Placement:</strong> {campaign.type === AD_TYPES.SPOTLIGHT ? `Spotlight position ${campaign.placementNumber}` : 'Featured Product position'}</p><p><strong>Demo transaction:</strong> {campaign.transactionReference || 'No completed demo payment'} · {campaign.paymentStatus}</p>
                      {campaign.rejectionReason && <p className="mt-1 text-rose-700"><strong>Admin rejection reason:</strong> {campaign.rejectionReason}</p>}
                      {campaign.refundStatus && <p className="mt-1 text-amber-800"><strong>Refund note:</strong> {campaign.refundStatus}; no real refund was initiated.</p>}
                      {campaign.status === 'Pending Payment' && <DemoPaymentControls campaign={campaign} onResult={handlePayment} />}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : <EmptyState title="No campaigns found" description="Start by creating an advertisement with one of your eligible products." action={<button type="button" className={primaryButtonClass} onClick={() => setActiveTab('create')}>Create advertisement</button>} />}
        </Panel>
      )}
    </div>
  );
}