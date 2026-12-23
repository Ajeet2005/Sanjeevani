import { isOrderFullyDelivered } from './orderFlow.js';

const STORAGE_PREFIX = 'sanjeevani_rewards_v1';
export const REVIEW_REWARD_POINTS = 350;

export const REWARD_OPTIONS = [
  { points: 100, value: 50, title: 'Rs. 50 off', minimum: 500 },
  { points: 250, value: 150, title: 'Rs. 150 off', minimum: 1000 },
  { points: 500, value: 350, title: 'Rs. 350 off', minimum: 1500 },
  { points: 1000, value: 800, title: 'Rs. 800 off', minimum: 2500 },
];

const INITIAL_REWARDS = {
  availablePoints: 430,
  lifetimePoints: 680,
  redeemedPoints: 250,
  awardedOrderIds: [],
  awardedReviewIds: [],
  coupons: [],
  history: [
    { id: 'seed-1', date: '2026-12-06', description: 'Points balance carried forward', points: 680 },
    { id: 'seed-2', date: '2026-12-08', description: 'Rs. 150 reward redeemed', points: -250 },
  ],
};

export function getRewardsStorageKey(identifier) {
  const safeIdentifier = String(identifier || 'guest').trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  return `${STORAGE_PREFIX}_${safeIdentifier}`;
}

export function readRewards(identifier) {
  if (typeof window === 'undefined') return INITIAL_REWARDS;
  try {
    const saved = JSON.parse(window.localStorage.getItem(getRewardsStorageKey(identifier)) || 'null');
    return saved && typeof saved === 'object' ? { ...INITIAL_REWARDS, ...saved } : INITIAL_REWARDS;
  } catch {
    return INITIAL_REWARDS;
  }
}

export function writeRewards(identifier, rewards) {
  if (typeof window !== 'undefined') window.localStorage.setItem(getRewardsStorageKey(identifier), JSON.stringify(rewards));
}

export function getRewardTier(lifetimePoints) {
  const points = Number(lifetimePoints || 0);
  if (points >= 3000) return { name: 'Platinum', next: null, floor: 3000, ceiling: null };
  if (points >= 1500) return { name: 'Gold', next: 'Platinum', floor: 1500, ceiling: 3000 };
  if (points >= 500) return { name: 'Silver', next: 'Gold', floor: 500, ceiling: 1500 };
  return { name: 'Bronze', next: 'Silver', floor: 0, ceiling: 500 };
}

export function awardCompletedOrderPoints(identifier, order) {
  if (!order || !isOrderFullyDelivered(order)) return false;
  const current = readRewards(identifier);
  if (current.awardedOrderIds.includes(order.id)) return false;
  const eligibleSpend = (order.items || []).filter((item) => item.status !== 'Cancelled')
    .reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || item.quantity || 1), 0);
  const points = Math.floor(eligibleSpend / 100);
  if (!points) return false;
  writeRewards(identifier, {
    ...current,
    availablePoints: current.availablePoints + points,
    lifetimePoints: current.lifetimePoints + points,
    awardedOrderIds: [...current.awardedOrderIds, order.id],
    history: [{ id: `earn-${order.id}`, date: new Date().toISOString().slice(0, 10), description: `Completed order ${order.id}`, points }, ...current.history],
  });
  return true;
}

export function awardReviewPoints(identifier, reviewId) {
  if (!reviewId) return false;
  const current = readRewards(identifier);
  const awardedReviewIds = Array.isArray(current.awardedReviewIds) ? current.awardedReviewIds : [];
  if (awardedReviewIds.includes(reviewId)) return false;

  writeRewards(identifier, {
    ...current,
    availablePoints: Number(current.availablePoints || 0) + REVIEW_REWARD_POINTS,
    lifetimePoints: Number(current.lifetimePoints || 0) + REVIEW_REWARD_POINTS,
    awardedReviewIds: [...awardedReviewIds, reviewId],
    history: [
      {
        id: `earn-review-${reviewId}`,
        date: new Date().toISOString().slice(0, 10),
        description: `Review reward · ${reviewId}`,
        points: REVIEW_REWARD_POINTS,
      },
      ...current.history,
    ],
  });
  return true;
}

export function redeemReward(identifier, reward) {
  const current = readRewards(identifier);
  if (current.availablePoints < reward.points) return { ok: false, rewards: current };
  const code = `SJ${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 90);
  const coupon = {
    code, type: 'flat', value: reward.value, minPurchase: reward.minimum,
    description: reward.title, label: reward.title, scope: 'all', eligibleCategories: ['All'],
    validUntil: expiresAt.toISOString().slice(0, 10), source: 'rewards', used: false,
  };
  const next = {
    ...current,
    availablePoints: current.availablePoints - reward.points,
    redeemedPoints: current.redeemedPoints + reward.points,
    coupons: [...current.coupons, coupon],
    history: [{ id: `redeem-${code}`, date: new Date().toISOString().slice(0, 10), description: `${reward.title} coupon ${code}`, points: -reward.points }, ...current.history],
  };
  writeRewards(identifier, next);
  return { ok: true, rewards: next, coupon };
}

export function markRewardCouponUsed(identifier, code) {
  const current = readRewards(identifier);
  writeRewards(identifier, { ...current, coupons: current.coupons.map((coupon) => coupon.code === code ? { ...coupon, used: true } : coupon) });
}
