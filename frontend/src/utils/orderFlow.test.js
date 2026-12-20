import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canCancelOrder,
  canReviewOrderItem,
  getOrderDeliveryDate,
  updateOrderItemReview,
  updateOrderItemVendorReply,
} from './orderFlow.js';

test('ordinary cancellation is limited to orders that have not been dispatched', () => {
  for (const status of ['Processing', 'Confirmed', 'Packed', 'Awaiting Payment', 'Payment Failed']) {
    assert.equal(canCancelOrder({ status }), true, `${status} should be cancellable`);
  }

  for (const status of ['In Transit', 'Out for Delivery', 'Shipped', 'Dispatched', 'Delivered', 'Cancelled']) {
    assert.equal(canCancelOrder({ status }), false, `${status} should not be directly cancellable`);
  }
});

test('delivery estimates preserve saved dates and estimate two to four days after order placement when missing', () => {
  assert.deepEqual(getOrderDeliveryDate({ status: 'Processing', expectedDeliveryDate: 'Dec 24, 2026' }), {
    label: 'Estimated delivery date',
    value: 'Dec 24, 2026',
  });
  assert.deepEqual(getOrderDeliveryDate({ status: 'Processing', date: 'Dec 19, 2026' }), {
    label: 'Estimated delivery date',
    value: 'Dec 21, 2026 – Dec 23, 2026',
  });
  for (const date of ['19/12/2026, 5:55:00 PM', '12/19/2026, 5:55:00 PM']) {
    assert.deepEqual(getOrderDeliveryDate({ status: 'Processing', date }), {
      label: 'Estimated delivery date',
      value: 'Dec 21, 2026 – Dec 23, 2026',
    });
  }
});

test('delivered orders continue to show their actual delivery date', () => {
  assert.deepEqual(getOrderDeliveryDate({ status: 'Delivered', actualDeliveryDate: 'Dec 20, 2026 · 11:00 AM', date: 'Dec 19, 2026' }), {
    label: 'Delivered on',
    value: 'Dec 20, 2026 · 11:00 AM',
  });
});

test('a product review is eligible only after its order item is delivered', () => {
  const order = { status: 'Processing' };

  assert.equal(canReviewOrderItem(order, { id: 'item-1', status: 'Delivered' }), true);
  assert.equal(canReviewOrderItem(order, { id: 'item-2', status: 'In Transit' }), false);
  assert.equal(canReviewOrderItem(order, { id: 'item-3', status: 'Cancelled' }), false);
  assert.equal(canReviewOrderItem({ status: 'Delivered' }, { id: 'item-4' }), true);
});

test('review saves require a delivered purchase and update one review per order item', () => {
  const orders = [{ id: 'order-1', status: 'Processing', items: [{ id: 'item-1', status: 'Delivered' }, { id: 'item-2', status: 'In Transit' }] }];
  const firstSave = updateOrderItemReview(orders, 'order-1', 'item-1', { rating: 5, comment: 'Arrived as expected.' });
  assert.equal(firstSave.updated, true);
  assert.equal(firstSave.orders[0].items.length, 2);
  assert.equal(firstSave.orders[0].items[0].review.rating, 5);

  const edit = updateOrderItemReview(firstSave.orders, 'order-1', 'item-1', { rating: 4, comment: 'Updated my feedback.' });
  assert.equal(edit.orders[0].items.length, 2);
  assert.equal(edit.orders[0].items[0].review.comment, 'Updated my feedback.');
  assert.equal(updateOrderItemReview(orders, 'order-1', 'item-2', { rating: 5, comment: 'Too early.' }).updated, false);
});

test('only the vendor on a purchased item can reply to its review', () => {
  const orders = [{ id: 'order-1', vendorId: 'vendor-everest', items: [{ id: 'item-1', status: 'Delivered', review: { rating: 5, comment: 'Good.' } }] }];
  assert.equal(updateOrderItemVendorReply(orders, 'order-1', 'item-1', 'vendor-pokhara', 'Thanks.').updated, false);
  const reply = updateOrderItemVendorReply(orders, 'order-1', 'item-1', 'vendor-everest', 'Thanks for your feedback.');
  assert.equal(reply.updated, true);
  assert.equal(reply.orders[0].items[0].review.reply, 'Thanks for your feedback.');
});