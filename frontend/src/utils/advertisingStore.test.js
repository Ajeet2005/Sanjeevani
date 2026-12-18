import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AD_TYPES,
  calculateCampaignPrice,
  campaignDuration,
  createDemoCampaign,
  createEmptyAdvertisingState,
  getActiveDemoCampaigns,
  getAvailablePlacements,
  refreshDemoCampaignStatuses,
  reviewDemoCampaign,
  simulateDemoPayment,
  submitDemoCampaign,
} from './advertisingStore.js';

const NOW = new Date('2026-12-16T12:00:00.000Z');
const vendor = { vendorId: 'vendor-everest', vendorName: 'Everest Community Pharmacy' };
const product = { id: 'med-2', name: 'Skin cleanser', image: '/product.jpg', price: 680, vendorId: vendor.vendorId, vendorName: vendor.vendorName };

function makeCampaign(state, options = {}) {
  const result = createDemoCampaign(state, {
    ...vendor,
    product,
    type: AD_TYPES.SPOTLIGHT,
    placementNumber: 1,
    startDate: '2026-12-20',
    endDate: '2026-12-22',
    headline: 'Winter wellness',
    promotionalContent: 'Shop approved essentials.',
    ...options,
  }, NOW);
  assert.equal(result.ok, true, result.error);
  return result;
}

function pay(state, campaignId) {
  const result = simulateDemoPayment(state, campaignId, 'success', NOW);
  assert.equal(result.ok, true, result.error);
  return result.state;
}

test('duration and quote use inclusive days and configured placement pricing', () => {
  assert.equal(campaignDuration('2026-12-20', '2026-12-22'), 3);
  assert.equal(calculateCampaignPrice(AD_TYPES.SPOTLIGHT, '2026-12-20', '2026-12-22').total, 3600);
  assert.equal(calculateCampaignPrice(AD_TYPES.FEATURED, '2026-12-20', '2026-12-22').total, 9000);
  assert.equal(campaignDuration('2026-12-22', '2026-12-20'), 0);
});

test('four Spotlight positions are independent and only overlapping paid campaigns reserve slots', () => {
  let state = createEmptyAdvertisingState();
  const first = makeCampaign(state, { placementNumber: 1 });
  assert.deepEqual(getAvailablePlacements(first.state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-21', '2026-12-23'), [1, 2, 3, 4]);
  state = pay(first.state, first.campaign.id);
  assert.deepEqual(getAvailablePlacements(state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-21', '2026-12-23'), [2, 3, 4]);
  assert.deepEqual(getAvailablePlacements(state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-23', '2026-12-24'), [1, 2, 3, 4]);
});

test('Featured Product has one position and adjacent dates do not overlap', () => {
  const created = makeCampaign(createEmptyAdvertisingState(), {
    type: AD_TYPES.FEATURED,
    startDate: '2026-12-20',
    endDate: '2026-12-22',
  });
  const state = pay(created.state, created.campaign.id);
  assert.deepEqual(getAvailablePlacements(state.campaigns, AD_TYPES.FEATURED, '2026-12-22', '2026-12-24'), []);
  assert.deepEqual(getAvailablePlacements(state.campaigns, AD_TYPES.FEATURED, '2026-12-23', '2026-12-25'), [1]);
});

test('a vendor cannot advertise another vendor product and failed payment cannot be approved', () => {
  const state = createEmptyAdvertisingState();
  const invalid = createDemoCampaign(state, {
    ...vendor,
    product: { ...product, vendorId: 'vendor-pokhara' },
    type: AD_TYPES.SPOTLIGHT,
    placementNumber: 1,
    startDate: '2026-12-20',
    endDate: '2026-12-20',
  }, NOW);
  assert.equal(invalid.ok, false);

  const created = makeCampaign(state);
  const failed = simulateDemoPayment(created.state, created.campaign.id, 'failure', NOW);
  assert.equal(failed.ok, true);
  assert.equal(failed.campaign.paymentStatus, 'Failed');
  assert.equal(reviewDemoCampaign(failed.state, created.campaign.id, 'approve', {}, NOW).ok, false);
});

test('draft campaigns do not reserve a slot until submitted for payment', () => {
  const saved = createDemoCampaign(createEmptyAdvertisingState(), {
    ...vendor,
    product,
    type: AD_TYPES.SPOTLIGHT,
    placementNumber: 1,
    startDate: '2026-12-20',
    endDate: '2026-12-20',
    headline: 'Draft ad headline',
    promotionalContent: 'Draft product promotion copy.',
    saveAsDraft: true,
  }, NOW);
  assert.equal(saved.campaign.status, 'Draft');
  assert.equal(saved.campaign.paymentStatus, 'Not paid');
  assert.deepEqual(getAvailablePlacements(saved.state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-20', '2026-12-20'), [1, 2, 3, 4]);
  const submitted = submitDemoCampaign(saved.state, saved.campaign.id, vendor.vendorId, NOW);
  assert.equal(submitted.ok, true);
  assert.equal(submitted.campaign.status, 'Pending Payment');
  assert.deepEqual(getAvailablePlacements(submitted.state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-20', '2026-12-20'), [1, 2, 3, 4]);
});

test('Admin rejection requires a reason and releases a paid slot', () => {
  const created = makeCampaign(createEmptyAdvertisingState());
  const paid = pay(created.state, created.campaign.id);
  assert.equal(reviewDemoCampaign(paid, created.campaign.id, 'reject', { reason: ' ' }, NOW).ok, false);
  const rejected = reviewDemoCampaign(paid, created.campaign.id, 'reject', { reason: 'Update the promotion.' }, NOW);
  assert.equal(rejected.campaign.status, 'Rejected');
  assert.deepEqual(getAvailablePlacements(rejected.state.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-20', '2026-12-22'), [1, 2, 3, 4]);
});

test('approved campaigns schedule, activate on the start date, and expire after the end date', () => {
  const created = makeCampaign(createEmptyAdvertisingState());
  const paid = pay(created.state, created.campaign.id);
  const approved = reviewDemoCampaign(paid, created.campaign.id, 'approve', {}, NOW);
  assert.equal(approved.campaign.status, 'Scheduled');
  assert.deepEqual(getActiveDemoCampaigns(approved.state, AD_TYPES.SPOTLIGHT, NOW), []);
  const active = refreshDemoCampaignStatuses(approved.state, new Date('2026-12-20T08:00:00.000Z'));
  assert.equal(active.campaigns[0].status, 'Active');
  assert.equal(getActiveDemoCampaigns(active, AD_TYPES.SPOTLIGHT, new Date('2026-12-20T08:00:00.000Z')).length, 1);
  const expired = refreshDemoCampaignStatuses(active, new Date('2026-12-23T00:00:00.000Z'));
  assert.equal(expired.campaigns[0].status, 'Expired');
  assert.deepEqual(getAvailablePlacements(expired.campaigns, AD_TYPES.SPOTLIGHT, '2026-12-24', '2026-12-25'), [1, 2, 3, 4]);
});

test('payment completion rechecks availability when two requests chose the same slot', () => {
  const empty = createEmptyAdvertisingState();
  const first = makeCampaign(empty);
  const second = makeCampaign(first.state, {
    vendorId: 'vendor-pokhara',
    vendorName: 'Pokhara Family Medical',
    product: { ...product, vendorId: 'vendor-pokhara' },
  });
  const paidFirst = pay(second.state, first.campaign.id);
  const conflict = simulateDemoPayment(paidFirst, second.campaign.id, 'success', NOW);
  assert.equal(conflict.ok, false);
  assert.equal(conflict.campaign.status, 'Cancelled');
  assert.equal(conflict.campaign.paymentStatus, 'Refund review');
});