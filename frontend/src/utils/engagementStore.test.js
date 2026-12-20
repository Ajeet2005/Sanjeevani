import test from 'node:test';
import assert from 'node:assert/strict';
import {
  answerProductQuestion,
  buildWishlistSharePath,
  canAskProductQuestion,
  createDeliveryScheduleRequest,
  createProductQuestion,
  parseSharedWishlist,
  readEngagementState,
  transitionDeliveryScheduleRequest,
  DELIVERY_TIME_SLOTS,
  ENGAGEMENT_STORAGE_KEY,
} from './engagementStore.js';

test('reads an empty engagement store and tolerates invalid stored JSON', () => {
  assert.deepEqual(readEngagementState({ getItem: () => null }), { productQuestions: [], deliveryRequests: [] });
  assert.deepEqual(readEngagementState({ getItem: () => '{' }), { productQuestions: [], deliveryRequests: [] });
  assert.equal(ENGAGEMENT_STORAGE_KEY, 'sanjeevani_product_engagement_v1');
});

test('creates a scoped question and rejects duplicates and requests for personal healthcare guidance', () => {
  const input = { productId: 'med-1', productName: 'Sample product', vendorId: 'vendor-everest', customerId: 'CUSTOMER@example.com', question: 'Is this pack sealed?' };
  const { question, error } = createProductQuestion(input, [], { now: Date.UTC(2026, 11, 18), id: 'Q-1' });
  assert.equal(error, '');
  assert.equal(question.id, 'Q-1');
  assert.equal(question.customerId, 'customer@example.com');
  assert.equal(createProductQuestion(input, [question]).error, 'You already have this question awaiting an answer.');
  assert.match(createProductQuestion({ ...input, question: 'What dosage should I take?' }).error, /licensed professional/);
});

test('allows signed-in users to ask product questions regardless of their demo role', () => {
  assert.equal(canAskProductQuestion(null), false);
  assert.equal(canAskProductQuestion({ role: 'customer', identifier: 'customer@example.com' }), true);
  assert.equal(canAskProductQuestion({ role: 'vendor', identifier: 'vendor@example.com' }), true);
  assert.equal(canAskProductQuestion({ role: 'admin', identifier: 'admin@example.com' }), true);
  assert.equal(canAskProductQuestion({ role: 'customer' }), false);
});

test('only the supplying vendor can answer an unanswered product question', () => {
  const { question } = createProductQuestion({ productId: 'med-1', vendorId: 'vendor-everest', customerId: 'customer@example.com', question: 'Is this pack sealed?' }, [], { id: 'Q-2' });
  assert.equal(answerProductQuestion(question, 'vendor-pokhara', 'Yes, the retail pack is sealed.').updated, false);
  const result = answerProductQuestion(question, 'vendor-everest', 'Yes, the retail pack is sealed.', { now: Date.UTC(2026, 11, 18) });
  assert.equal(result.updated, true);
  assert.equal(result.question.status, 'Answered');
  assert.equal(answerProductQuestion(result.question, 'vendor-everest', 'Updated answer').updated, false);
});

test('validates future schedule dates, offered slots, duplicate active requests, and vendor decisions', () => {
  const now = new Date(2026, 11, 18, 12).getTime();
  const input = { orderId: 'ORD-1', customerId: 'customer@example.com', vendorId: 'vendor-everest', requestedDate: '2026-12-19', timeSlot: DELIVERY_TIME_SLOTS[0] };
  const { request, error } = createDeliveryScheduleRequest(input, [], { now, id: 'D-1' });
  assert.equal(error, '');
  assert.equal(request.status, 'Requested');
  assert.match(createDeliveryScheduleRequest({ ...input, requestedDate: '2026-12-18' }, [], { now }).error, /future/);
  assert.match(createDeliveryScheduleRequest({ ...input, timeSlot: 'Overnight' }, [], { now }).error, /time slot/);
  assert.match(createDeliveryScheduleRequest(input, [request], { now }).error, /already active/);
  assert.equal(transitionDeliveryScheduleRequest(request, 'Approved', 'vendor-pokhara').updated, false);
  assert.match(transitionDeliveryScheduleRequest(request, 'Declined', 'vendor-everest').error, /reason/);
  assert.equal(transitionDeliveryScheduleRequest(request, 'Approved', 'vendor-everest').request.status, 'Approved');
});

test('shares a sanitized wishlist snapshot and safely reads invalid share data', () => {
  const path = buildWishlistSharePath([{ id: 'nutri-1', name: 'Vitamin C', price: 250, image: 'https://example.test/item.jpg' }]);
  const params = new URLSearchParams(path.split('?')[1]);
  assert.deepEqual(parseSharedWishlist(params.get('items')), [{
    id: 'nutri-1', name: 'Vitamin C', brand: '', image: 'https://example.test/item.jpg', price: 250, mrp: 0,
    unit: '', wishlistType: 'product', ratePerDay: 0, refundableDeposit: 0,
  }]);
  assert.deepEqual(parseSharedWishlist('not-json'), []);
});