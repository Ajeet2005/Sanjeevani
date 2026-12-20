import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateVendorEarnings,
  createPayoutRequestRecord,
  createReturnRequestRecord,
  getReturnEligibility,
  transitionPayoutRequest,
  transitionReturnRequest,
} from './commerceRules.js';

const deliveredAt = new Date('2026-12-10T12:00:00Z').getTime();
const order = {
  id: 'ORD-1',
  status: 'Delivered',
  paymentStatus: 'Paid',
  transactionId: 'KHL-1',
  actualDeliveryDate: 'Dec 10, 2026 · 12:00 PM',
  items: [{ id: 'p-1', name: 'Daily supplement', price: 500, qty: 2, status: 'Delivered', vendorId: 'vendor-one' }],
};

test('return eligibility enforces paid delivery, return windows, prescription restrictions, and duplicate requests', () => {
  assert.equal(getReturnEligibility(order, order.items[0], { now: deliveredAt + 2 * 86400000 }).eligible, true);
  assert.equal(getReturnEligibility({ ...order, paymentStatus: 'Pending' }, order.items[0], { now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility(order, { ...order.items[0], status: 'Processing' }, { now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility({ ...order, groupType: 'Equipment rental' }, order.items[0], { now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility(order, { ...order.items[0], refundStatus: 'Refunded' }, { now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility(order, { ...order.items[0], refundedAmount: 50 }, { now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility(order, order.items[0], { now: deliveredAt + 15 * 86400000 }).eligible, false);
  assert.equal(getReturnEligibility(order, order.items[0], { product: { requiresPrescription: true }, now: deliveredAt }).eligible, false);
  assert.equal(getReturnEligibility(order, order.items[0], { priorRequests: [{ orderId: order.id, itemId: 'p-1', status: 'Approved' }], now: deliveredAt }).eligible, false);
});

test('return requests validate quantity, reason, paid amount, and rejection transitions', () => {
  const created = createReturnRequestRecord({
    order,
    item: order.items[0],
    customerId: 'customer@example.com',
    customerName: 'Customer',
    reason: 'Damaged product',
    quantity: 1,
    evidence: [{ name: 'photo.jpg', type: 'image/jpeg', size: 100 }],
  }, [], { now: deliveredAt, id: 'RET-1' });
  assert.equal(created.error, '');
  assert.equal(created.request.requestedAmount, 500);
  assert.equal(created.request.paymentReference, 'KHL-1');
  assert.equal(createReturnRequestRecord({ order, item: order.items[0], customerId: 'c', reason: 'Wrong product received', quantity: 3 }, [], { now: deliveredAt }).request, null);
  assert.equal(createReturnRequestRecord({ order, item: order.items[0], customerId: 'c', reason: 'Damaged product', quantity: 1 }, [], { now: deliveredAt, id: 'RET-2' }).request.status, 'Requested');
  const rejectedWithoutReason = transitionReturnRequest(created.request, 'Rejected', '  ');
  assert.equal(rejectedWithoutReason.updated, false);
  const approved = transitionReturnRequest(created.request, 'Approved', 'Evidence reviewed', 'Vendor');
  assert.equal(approved.request.status, 'Approved');
  assert.equal(transitionReturnRequest(approved.request, 'Refunded').updated, false);

  const discountedOrder = { ...order, subtotal: 1000, discount: 200, total: 800 };
  const partialReturn = createReturnRequestRecord({
    order: discountedOrder,
    item: discountedOrder.items[0],
    customerId: 'customer@example.com',
    reason: 'Wrong product received',
    quantity: 1,
  }, [], { now: deliveredAt, id: 'RET-DISCOUNTED' });
  assert.equal(partialReturn.request.refundAmount, 400);
});

test('earnings snapshot commissions, exclude cancelled/unpaid/rentals, deduct refunds, and reserve payouts once', () => {
  const summary = calculateVendorEarnings({
    vendorId: 'vendor-one',
    orders: [
      { ...order, commissionRate: 10 },
      { ...order, id: 'ORD-2', paymentStatus: 'Pending' },
      { ...order, id: 'ORD-3', status: 'Cancelled' },
      { ...order, id: 'ORD-4', groupType: 'rental' },
    ],
    returnRequests: [{ vendorId: 'vendor-one', status: 'Refunded', requestedAmount: 500, refundAmount: 200 }],
    payoutRequests: [
      { vendorId: 'vendor-one', status: 'Completed', amount: 100 },
      { vendorId: 'vendor-one', status: 'Requested', amount: 100 },
    ],
  });
  assert.equal(summary.totalSales, 1000);
  assert.equal(summary.grossRevenue, 1000);
  assert.equal(summary.commission, 100);
  assert.equal(summary.refundDeductions, 200);
  assert.equal(summary.pendingEarnings, 0);
  assert.equal(summary.availableBalance, 500);
});

test('payout requests and admin transitions enforce balances and rejection reasons', () => {
  assert.equal(createPayoutRequestRecord({ vendorId: 'vendor-one', amount: 101, availableBalance: 100, method: 'Khalti demo settlement', now: deliveredAt }).request, null);
  assert.equal(createPayoutRequestRecord({ vendorId: 'vendor-one', amount: 10, availableBalance: 100, method: 'Bank transfer (demo)', now: deliveredAt }).request, null);
  assert.equal(createPayoutRequestRecord({ vendorId: 'vendor-one', amount: 10, availableBalance: 100, method: 'Khalti demo settlement', destinationLabel: 'x'.repeat(61), now: deliveredAt }).request, null);
  const result = createPayoutRequestRecord({ vendorId: 'vendor-one', amount: 100, availableBalance: 100, method: 'Khalti demo settlement', now: deliveredAt, id: 'PAY-1' });
  assert.equal(result.request.status, 'Requested');
  assert.equal(transitionPayoutRequest(result.request, 'Rejected').updated, false);
  const approved = transitionPayoutRequest(result.request, 'Approved', '', 'Admin');
  const processing = transitionPayoutRequest(approved.request, 'Processing');
  assert.equal(transitionPayoutRequest(processing.request, 'Completed').request.status, 'Completed');
});