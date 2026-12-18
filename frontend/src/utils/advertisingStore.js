export const ADVERTISING_STORAGE_KEY = 'sanjeevani_advertising_demo_v1';
export const ADVERTISING_CHANGE_EVENT = 'sanjeevani-advertising-demo-change';

export const AD_TYPES = {
  SPOTLIGHT: 'spotlight',
  FEATURED: 'featured',
};

export const DEFAULT_AD_PRICING = {
  spotlightDailyRate: 1200,
  featuredDailyRate: 3000,
  minimumDays: 1,
  maximumDays: 30,
};

const RESERVED_STATUSES = new Set(['Pending Approval', 'Approved', 'Scheduled', 'Active', 'Paused']);
const TERMINAL_STATUSES = new Set(['Rejected', 'Cancelled', 'Expired']);
const DAY_MS = 24 * 60 * 60 * 1000;

export function createEmptyAdvertisingState() {
  return { pricing: { ...DEFAULT_AD_PRICING }, campaigns: [] };
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : null;
}

export function formatDemoDate(value) {
  return (value instanceof Date ? value : new Date(value)).toISOString().slice(0, 10);
}

export function getTodayDemoDate() {
  return formatDemoDate(new Date());
}

export function campaignDuration(startDate, endDate) {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  return start === null || end === null || end < start ? 0 : Math.floor((end - start) / DAY_MS) + 1;
}

export function calculateCampaignPrice(type, startDate, endDate, pricing = DEFAULT_AD_PRICING) {
  const days = campaignDuration(startDate, endDate);
  const dailyRate = type === AD_TYPES.SPOTLIGHT
    ? Number(pricing.spotlightDailyRate)
    : type === AD_TYPES.FEATURED
      ? Number(pricing.featuredDailyRate)
      : NaN;
  const minimumDays = Number(pricing.minimumDays);
  const maximumDays = Number(pricing.maximumDays);
  const valid = days > 0 && Number.isFinite(dailyRate) && dailyRate >= 0
    && Number.isInteger(minimumDays) && Number.isInteger(maximumDays)
    && minimumDays > 0 && maximumDays >= minimumDays
    && days >= minimumDays && days <= maximumDays;
  return {
    days,
    dailyRate,
    total: valid ? days * dailyRate : 0,
    valid,
    error: days === 0
      ? 'Choose a valid start and end date.'
      : days < minimumDays
        ? `Campaigns must run for at least ${minimumDays} day${minimumDays === 1 ? '' : 's'}.`
        : days > maximumDays
          ? `Campaigns can run for at most ${maximumDays} days.`
          : !Number.isFinite(dailyRate) || dailyRate < 0
            ? 'The demo price is not configured for this placement.'
            : null,
  };
}

function collectionOf(value) {
  return Array.isArray(value) ? value : value?.campaigns || [];
}

function overlaps(firstStart, firstEnd, secondStart, secondEnd) {
  const a = parseDate(firstStart);
  const b = parseDate(firstEnd);
  const c = parseDate(secondStart);
  const d = parseDate(secondEnd);
  return a !== null && b !== null && c !== null && d !== null && a <= d && b >= c;
}

function claimsPlacement(campaign) {
  return campaign.paymentStatus === 'Paid' && RESERVED_STATUSES.has(campaign.status);
}

export function getAvailablePlacements(campaigns, type, startDate, endDate, excludeCampaignId = null) {
  if (!campaignDuration(startDate, endDate) || ![AD_TYPES.SPOTLIGHT, AD_TYPES.FEATURED].includes(type)) return [];
  const count = type === AD_TYPES.SPOTLIGHT ? 4 : 1;
  const items = collectionOf(campaigns);
  return Array.from({ length: count }, (_, index) => index + 1).filter((placementNumber) => (
    !items.some((campaign) => campaign.id !== excludeCampaignId
      && campaign.type === type
      && Number(campaign.placementNumber) === placementNumber
      && claimsPlacement(campaign)
      && overlaps(startDate, endDate, campaign.startDate, campaign.endDate))
  ));
}

function replaceCampaign(state, updated) {
  return { ...state, campaigns: state.campaigns.map((campaign) => campaign.id === updated.id ? updated : campaign) };
}

export function createDemoCampaign(state, draft, now = new Date()) {
  const today = formatDemoDate(now);
  const quote = calculateCampaignPrice(draft.type, draft.startDate, draft.endDate, state.pricing);
  if (!draft.vendorId || !draft.vendorName) return { ok: false, error: 'Vendor information is required.' };
  if (!draft.product?.id || !draft.product?.name || draft.product.vendorId !== draft.vendorId) {
    return { ok: false, error: 'Choose an eligible product belonging to your vendor account.' };
  }
  if (!String(draft.headline || '').trim() || !String(draft.promotionalContent || '').trim()) {
    return { ok: false, error: 'Add a headline and supporting promotional text.' };
  }
  if (!quote.valid) return { ok: false, error: quote.error };
  if (draft.startDate < today) return { ok: false, error: 'Campaigns cannot start in the past.' };
  if (!getAvailablePlacements(state.campaigns, draft.type, draft.startDate, draft.endDate).includes(Number(draft.placementNumber))) {
    return { ok: false, error: 'That placement is no longer available for the selected dates.' };
  }

  const campaign = {
    id: `AD-${now.getTime()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    vendorId: draft.vendorId,
    vendorName: draft.vendorName,
    product: {
      id: draft.product.id,
      name: draft.product.name,
      image: draft.product.image || '',
      price: Number(draft.product.price) || 0,
      vendorId: draft.product.vendorId,
      vendorName: draft.product.vendorName || draft.vendorName,
      href: `/product/${encodeURIComponent(draft.product.id)}`,
    },
    type: draft.type,
    placementNumber: Number(draft.placementNumber),
    startDate: draft.startDate,
    endDate: draft.endDate,
    days: quote.days,
    dailyRate: quote.dailyRate,
    price: quote.total,
    headline: String(draft.headline || '').trim(),
    promotionalContent: String(draft.promotionalContent || '').trim(),
    ctaLabel: String(draft.ctaLabel || 'Shop now').trim() || 'Shop now',
    paymentStatus: draft.saveAsDraft ? 'Not paid' : 'Pending',
    approvalStatus: draft.saveAsDraft ? 'Draft' : 'Pending',
    status: draft.saveAsDraft ? 'Draft' : 'Pending Payment',
    rejectionReason: '',
    refundStatus: '',
    transactionReference: '',
    createdAt: now.toISOString(),
    approvedAt: '',
    impressions: 0,
    clicks: 0,
  };
  return { ok: true, campaign, state: { ...state, campaigns: [campaign, ...state.campaigns] } };
}

export function submitDemoCampaign(state, campaignId, vendorId, now = new Date()) {
  const campaign = state.campaigns.find((item) => item.id === campaignId && item.vendorId === vendorId);
  if (!campaign || campaign.status !== 'Draft') return { ok: false, error: 'Only your saved drafts can be submitted.' };
  const quote = calculateCampaignPrice(campaign.type, campaign.startDate, campaign.endDate, state.pricing);
  if (!quote.valid) return { ok: false, error: quote.error };
  if (campaign.startDate < formatDemoDate(now)) return { ok: false, error: 'Campaigns cannot start in the past.' };
  if (!getAvailablePlacements(state.campaigns, campaign.type, campaign.startDate, campaign.endDate, campaign.id).includes(Number(campaign.placementNumber))) {
    return { ok: false, error: 'That placement is no longer available for the selected dates.' };
  }
  const updated = {
    ...campaign,
    days: quote.days,
    dailyRate: quote.dailyRate,
    price: quote.total,
    paymentStatus: 'Pending',
    approvalStatus: 'Pending',
    status: 'Pending Payment',
    submittedAt: now.toISOString(),
  };
  return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
}

export function simulateDemoPayment(state, campaignId, outcome, now = new Date()) {
  const campaign = state.campaigns.find((item) => item.id === campaignId);
  if (!campaign || campaign.status !== 'Pending Payment') return { ok: false, error: 'This campaign is not awaiting demo payment.' };
  if (!['success', 'failure', 'cancel'].includes(outcome)) return { ok: false, error: 'Choose a valid demo payment result.' };
  if (outcome === 'failure') {
    const updated = { ...campaign, paymentStatus: 'Failed', lastPaymentAttemptAt: now.toISOString() };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated), message: 'Demo payment failed. You can retry or cancel this request.' };
  }
  if (outcome === 'cancel') {
    const updated = { ...campaign, status: 'Cancelled', paymentStatus: 'Cancelled', cancelledAt: now.toISOString() };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated), message: 'Demo checkout was cancelled.' };
  }

  const available = getAvailablePlacements(state.campaigns, campaign.type, campaign.startDate, campaign.endDate, campaign.id);
  if (!available.includes(Number(campaign.placementNumber))) {
    const updated = {
      ...campaign,
      status: 'Cancelled',
      paymentStatus: 'Refund review',
      refundStatus: 'Demo refund review required',
      cancelledAt: now.toISOString(),
    };
    return {
      ok: false,
      campaign: updated,
      state: replaceCampaign(state, updated),
      error: 'The placement was booked by another campaign before payment completed. The demo payment is marked for refund review.',
    };
  }
  const updated = {
    ...campaign,
    paymentStatus: 'Paid',
    status: 'Pending Approval',
    transactionReference: `DEMO-KHL-${now.getTime()}`,
    paidAt: now.toISOString(),
  };
  return { ok: true, campaign: updated, state: replaceCampaign(state, updated), message: 'Demo payment recorded. The request is now waiting for Admin approval.' };
}

export function reviewDemoCampaign(state, campaignId, action, options = {}, now = new Date()) {
  const campaign = state.campaigns.find((item) => item.id === campaignId);
  if (!campaign) return { ok: false, error: 'Campaign not found.' };

  if (action === 'reject') {
    const reason = String(options.reason || '').trim();
    if (!reason) return { ok: false, error: 'A rejection reason is required.' };
    if (campaign.status !== 'Pending Approval') return { ok: false, error: 'Only paid requests pending approval can be rejected.' };
    const updated = {
      ...campaign,
      status: 'Rejected',
      approvalStatus: 'Rejected',
      rejectionReason: reason,
      refundStatus: campaign.paymentStatus === 'Paid' ? 'Demo refund review required' : '',
      reviewedAt: now.toISOString(),
    };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
  }

  if (action === 'approve') {
    if (campaign.status !== 'Pending Approval' || campaign.paymentStatus !== 'Paid') {
      return { ok: false, error: 'Verify demo payment before approving this request.' };
    }
    const startDate = options.startDate || campaign.startDate;
    const endDate = options.endDate || campaign.endDate;
    const placementNumber = Number(options.placementNumber ?? campaign.placementNumber);
    const quote = calculateCampaignPrice(campaign.type, startDate, endDate, {
      spotlightDailyRate: campaign.type === AD_TYPES.SPOTLIGHT ? campaign.dailyRate : state.pricing.spotlightDailyRate,
      featuredDailyRate: campaign.type === AD_TYPES.FEATURED ? campaign.dailyRate : state.pricing.featuredDailyRate,
      minimumDays: state.pricing.minimumDays,
      maximumDays: state.pricing.maximumDays,
    });
    if (!quote.valid) return { ok: false, error: quote.error };
    if (quote.total !== campaign.price) return { ok: false, error: 'Changing the paid campaign duration would change its price; create a new request to use different dates.' };
    const today = formatDemoDate(now);
    if (startDate < today) return { ok: false, error: 'A campaign cannot be scheduled to start in the past.' };
    const available = getAvailablePlacements(state.campaigns, campaign.type, startDate, endDate, campaign.id);
    if (!available.includes(placementNumber)) return { ok: false, error: 'That placement is already reserved for the selected dates.' };
    if (endDate < today) return { ok: false, error: 'An expired campaign cannot be approved.' };
    const updated = {
      ...campaign,
      startDate,
      endDate,
      placementNumber,
      status: startDate > today ? 'Scheduled' : 'Active',
      approvalStatus: 'Approved',
      approvedAt: now.toISOString(),
      rejectionReason: '',
    };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
  }

  if (action === 'pause') {
    if (!['Scheduled', 'Active'].includes(campaign.status)) return { ok: false, error: 'Only scheduled or active campaigns can be paused.' };
    const updated = { ...campaign, status: 'Paused', pausedAt: now.toISOString() };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
  }

  if (action === 'resume') {
    if (campaign.status !== 'Paused') return { ok: false, error: 'Only paused campaigns can be resumed.' };
    const today = formatDemoDate(now);
    if (campaign.endDate < today) return { ok: false, error: 'An expired campaign cannot be resumed.' };
    const available = getAvailablePlacements(state.campaigns, campaign.type, campaign.startDate, campaign.endDate, campaign.id);
    if (!available.includes(Number(campaign.placementNumber))) return { ok: false, error: 'The placement is no longer available for the campaign dates.' };
    const updated = { ...campaign, status: campaign.startDate > today ? 'Scheduled' : 'Active', resumedAt: now.toISOString() };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
  }

  if (action === 'terminate') {
    if (TERMINAL_STATUSES.has(campaign.status)) return { ok: false, error: 'This campaign has already ended.' };
    const updated = {
      ...campaign,
      status: 'Cancelled',
      refundStatus: campaign.paymentStatus === 'Paid' ? 'Demo refund review required' : campaign.refundStatus,
      terminatedAt: now.toISOString(),
    };
    return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
  }

  return { ok: false, error: 'Unsupported campaign action.' };
}

export function cancelDemoCampaign(state, campaignId, vendorId, now = new Date()) {
  const campaign = state.campaigns.find((item) => item.id === campaignId && item.vendorId === vendorId);
  if (!campaign || !['Draft', 'Pending Payment', 'Pending Approval'].includes(campaign.status)) {
    return { ok: false, error: 'Only your pending campaigns can be cancelled.' };
  }
  const updated = {
    ...campaign,
    status: 'Cancelled',
    paymentStatus: campaign.paymentStatus === 'Paid' ? 'Paid' : 'Cancelled',
    refundStatus: campaign.paymentStatus === 'Paid' ? 'Demo refund review required' : '',
    cancelledAt: now.toISOString(),
  };
  return { ok: true, campaign: updated, state: replaceCampaign(state, updated) };
}

export function updateDemoPricing(state, pricing) {
  const next = {
    spotlightDailyRate: Number(pricing.spotlightDailyRate),
    featuredDailyRate: Number(pricing.featuredDailyRate),
    minimumDays: Number(pricing.minimumDays),
    maximumDays: Number(pricing.maximumDays),
  };
  if (Object.values(next).some((value) => !Number.isFinite(value) || value < 0)
    || !Number.isInteger(next.minimumDays) || !Number.isInteger(next.maximumDays)
    || next.minimumDays < 1 || next.maximumDays < next.minimumDays) {
    return { ok: false, error: 'Enter valid NPR daily rates and a campaign duration range.' };
  }
  return { ok: true, state: { ...state, pricing: next } };
}

export function refreshDemoCampaignStatuses(state, now = new Date()) {
  const today = formatDemoDate(now);
  let changed = false;
  const campaigns = state.campaigns.map((campaign) => {
    if (TERMINAL_STATUSES.has(campaign.status)) return campaign;
    let status = campaign.status;
    if (campaign.endDate < today) status = 'Expired';
    else if (campaign.approvalStatus === 'Approved' && campaign.paymentStatus === 'Paid' && status !== 'Paused') {
      status = campaign.startDate > today ? 'Scheduled' : 'Active';
    }
    if (status === campaign.status) return campaign;
    changed = true;
    return { ...campaign, status };
  });
  return changed ? { ...state, campaigns } : state;
}

export function getActiveDemoCampaigns(state, type, now = new Date()) {
  const today = formatDemoDate(now);
  return state.campaigns
    .filter((campaign) => campaign.type === type
      && campaign.status === 'Active'
      && campaign.paymentStatus === 'Paid'
      && campaign.approvalStatus === 'Approved'
      && campaign.startDate <= today
      && campaign.endDate >= today)
    .sort((first, second) => first.placementNumber - second.placementNumber);
}

export function recordDemoCampaignEvent(state, campaignId, eventType) {
  if (!['impression', 'click'].includes(eventType)) return state;
  const campaign = state.campaigns.find((item) => item.id === campaignId);
  if (!campaign || campaign.status !== 'Active') return state;
  const field = eventType === 'impression' ? 'impressions' : 'clicks';
  return replaceCampaign(state, { ...campaign, [field]: Math.max(0, Number(campaign[field]) || 0) + 1 });
}

export function readAdvertisingState() {
  let saved = null;
  try {
    saved = typeof window !== 'undefined' ? window.localStorage.getItem(ADVERTISING_STORAGE_KEY) : null;
  } catch {
    saved = null;
  }
  if (!saved) return createEmptyAdvertisingState();
  try {
    const parsed = JSON.parse(saved);
    const state = {
      pricing: { ...DEFAULT_AD_PRICING, ...(parsed?.pricing || {}) },
      campaigns: Array.isArray(parsed?.campaigns) ? parsed.campaigns : [],
    };
    return refreshDemoCampaignStatuses(state);
  } catch {
    return createEmptyAdvertisingState();
  }
}

export function saveAdvertisingState(state) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(ADVERTISING_STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event(ADVERTISING_CHANGE_EVENT));
    }
  } catch {
    // Keep the in-memory workflow usable when browser storage is disabled.
  }
}

export function subscribeToAdvertisingState(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(ADVERTISING_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(ADVERTISING_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}