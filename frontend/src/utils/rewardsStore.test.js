import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import { awardReviewPoints, readRewards, REVIEW_REWARD_POINTS } from './rewardsStore.js';

let previousWindow;
let storage;

beforeEach(() => {
  previousWindow = globalThis.window;
  const values = new Map();
  storage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };
  globalThis.window = { localStorage: storage };
});

afterEach(() => {
  if (previousWindow === undefined) {
    delete globalThis.window;
  } else {
    globalThis.window = previousWindow;
  }
});

test('awards 350 ePoints once per product or rental review', () => {
  const identifier = 'customer@example.com';
  assert.equal(awardReviewPoints(identifier, 'product:ORD-1:med-1'), true);
  assert.equal(awardReviewPoints(identifier, 'product:ORD-1:med-1'), false);
  assert.equal(awardReviewPoints(identifier, 'rental:RNT-1'), true);

  const rewards = readRewards(identifier);
  assert.equal(rewards.availablePoints, 430 + REVIEW_REWARD_POINTS * 2);
  assert.equal(rewards.lifetimePoints, 680 + REVIEW_REWARD_POINTS * 2);
  assert.deepEqual(rewards.awardedReviewIds, ['product:ORD-1:med-1', 'rental:RNT-1']);
  assert.equal(rewards.history.filter((entry) => entry.points === REVIEW_REWARD_POINTS).length, 2);
});

test('does not award points without a review identifier', () => {
  assert.equal(awardReviewPoints('customer@example.com', ''), false);
  assert.equal(readRewards('customer@example.com').availablePoints, 430);
});