import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { awardCompletedOrderPoints, getRewardTier, readRewards, redeemReward, REWARD_OPTIONS } from '../../utils/rewardsStore.js';

const TIERS = [
  { name: 'Bronze', range: '0–499', floor: 0, tone: 'border-amber-200 bg-amber-50 text-amber-700' },
  { name: 'Silver', range: '500–1,499', floor: 500, tone: 'border-slate-200 bg-slate-100 text-slate-600' },
  { name: 'Gold', range: '1,500–2,999', floor: 1500, tone: 'border-yellow-200 bg-yellow-50 text-yellow-700' },
  { name: 'Platinum', range: '3,000+', floor: 3000, tone: 'border-violet-200 bg-violet-50 text-violet-700' },
];

const REWARD_FILTERS = [
  { id: 'all', label: 'All rewards', matches: () => true },
  { id: 'everyday', label: 'Everyday savings', matches: (reward) => reward.value <= 150 },
  { id: 'high-value', label: 'Higher-value savings', matches: (reward) => reward.value > 150 },
];

const formatDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString('en-NP', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function StarIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 2.7 2.83 5.74 6.34.92-4.58 4.46 1.08 6.31L12 17.15l-5.67 2.98 1.08-6.31-4.58-4.46 6.34-.92L12 2.7Z" />
    </svg>
  );
}

function RewardsArtwork() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -right-2 bottom-0 hidden h-48 w-52 sm:block lg:h-56 lg:w-60">
      <span className="absolute right-5 top-6 h-36 w-36 rounded-full border-[18px] border-white/10" />
      <span className="absolute right-40 top-12 h-3 w-3 rotate-45 bg-sky-200/90" />
      <span className="absolute right-12 top-2 text-3xl text-sky-200">✦</span>
      <div className="absolute bottom-7 right-12 h-28 w-32 -rotate-6 rounded-xl border border-white/60 bg-gradient-to-br from-white via-blue-100 to-blue-200 shadow-[0_16px_30px_rgba(2,16,56,0.28)]">
        <div className="absolute -top-4 left-1/2 h-5 w-20 -translate-x-1/2 rounded-t-md bg-[#8BB9FF]" />
        <div className="absolute -top-10 left-1/2 h-9 w-9 -translate-x-1/2 rounded-t-full rounded-bl-full border-[7px] border-[#9BC4FF] bg-transparent" />
        <div className="absolute -top-10 left-[calc(50%+2px)] h-9 w-9 -translate-x-1/2 rotate-90 rounded-t-full rounded-bl-full border-[7px] border-[#9BC4FF] bg-transparent" />
        <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#1A56DB]" />
        <div className="absolute bottom-4 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-white text-[#1A56DB] shadow-md">
          <StarIcon className="h-6 w-6" />
        </div>
      </div>
      <span className="absolute bottom-5 left-2 flex h-12 w-12 items-center justify-center rounded-full border-4 border-amber-200 bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-lg">
        <StarIcon className="h-6 w-6" />
      </span>
      <span className="absolute right-1 top-20 flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-100 bg-amber-400 text-white shadow-md">
        <StarIcon className="h-5 w-5" />
      </span>
    </div>
  );
}

function RewardVoucher({ value }) {
  return (
    <div aria-hidden="true" className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#DCEBFF] via-[#B8D5FF] to-[#E8F0FF]">
      <span className="absolute -left-5 -top-8 h-24 w-24 rounded-full bg-white/35" />
      <span className="absolute bottom-1 left-4 text-2xl text-[#67A4F8]">✦</span>
      <span className="absolute right-5 top-2 text-xl text-[#5C96EF]">✦</span>
      <div className="relative flex -rotate-6 items-center gap-2 rounded-lg border border-white/70 bg-gradient-to-r from-[#2778E9] to-[#0753C7] px-4 py-2.5 text-white shadow-[0_8px_15px_rgba(20,77,164,0.25)]">
        <span className="text-2xl font-black leading-none">%</span>
        <span className="h-8 border-l border-dashed border-white/60" />
        <span className="text-sm font-extrabold leading-tight">Rs. {value}<br /><span className="text-[9px] tracking-widest">OFF</span></span>
      </div>
      <span className="absolute right-3 top-2 rounded-full border border-amber-200 bg-white/90 px-2 py-1 text-[9px] font-extrabold text-[#18315A] shadow-sm">
        <span className="text-amber-500">★</span> Reward
      </span>
    </div>
  );
}

export default function RewardsPage() {
  const { user } = useAuth();
  const { account } = useAccount();
  const identity = user?.identifier || 'guest';
  const [rewards, setRewards] = useState(() => {
    (account.orders || []).forEach((order) => awardCompletedOrderPoints(identity, order));
    return readRewards(identity);
  });
  const [notice, setNotice] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const tier = getRewardTier(rewards.lifetimePoints);
  const tierProgress = tier.ceiling
    ? Math.min(100, ((rewards.lifetimePoints - tier.floor) / (tier.ceiling - tier.floor)) * 100)
    : 100;
  const journeyProgress = Math.min(100, (rewards.lifetimePoints / TIERS[TIERS.length - 1].floor) * 100);
  const activeCoupons = rewards.coupons.filter((coupon) => !coupon.used);
  const selectedFilter = REWARD_FILTERS.find((filter) => filter.id === activeFilter) || REWARD_FILTERS[0];
  const visibleRewards = REWARD_OPTIONS.filter(selectedFilter.matches);

  const redeem = (reward) => {
    const result = redeemReward(identity, reward);
    setRewards(result.rewards);
    setNotice(result.ok
      ? `Coupon ${result.coupon.code} is ready to use at checkout.`
      : 'You need more available points for this reward.');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]" aria-label="Rewards overview">
        <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#071D55] via-[#103F9E] to-[#1A56DB] px-5 py-6 text-white shadow-lg sm:px-7 sm:py-8">
          <span aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[26px] border-white/[0.08]" />
          <span aria-hidden="true" className="absolute -bottom-24 right-36 h-56 w-56 rounded-full border border-white/15" />
          <RewardsArtwork />
          <div className="relative z-10 max-w-xl sm:pr-28 lg:pr-36">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100">
              <StarIcon className="h-4 w-4 text-amber-300" /> Sanjeevani Rewards
            </p>
            <h1 className="mt-4 font-[var(--font-heading)] text-2xl font-extrabold leading-tight sm:text-3xl xl:text-4xl">
              Shop more,<br className="hidden sm:block" /> earn more rewards.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
              Collect points on eligible completed orders and redeem them for savings on your next purchase.
            </p>
            <Link to="/medicines" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#103F9E] shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50">
              Start earning today <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>

        <article className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white to-[#EDF4FF] p-5 shadow-sm sm:p-6">
          <span aria-hidden="true" className="absolute -right-6 top-14 h-20 w-20 rounded-full border-[12px] border-blue-100/70" />
          <div className="relative flex items-center justify-between gap-2">
            <h2 className="font-[var(--font-heading)] text-base font-extrabold text-[#0C2D7F]">Your points</h2>
            <a href="#points-activity" className="text-[10px] font-bold text-[#1A56DB] hover:underline">View history <span aria-hidden="true">→</span></a>
          </div>
          <div className="relative mt-5 flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-amber-200 bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-md" aria-hidden="true">
              <StarIcon className="h-7 w-7" />
            </span>
            <div>
              <p className="font-[var(--font-heading)] text-4xl font-extrabold leading-none tracking-tight text-[#0C2D7F] tabular-nums">{rewards.availablePoints.toLocaleString()}</p>
              <p className="mt-1 text-[11px] font-semibold text-slate-600">points available</p>
            </div>
          </div>
          <div className="relative mt-5">
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
              <span>{tier.name} tier progress</span>
              <span>{tier.next ? `${Math.max(0, tier.ceiling - rewards.lifetimePoints)} to ${tier.next}` : 'Top tier reached'}</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-blue-100" role="progressbar" aria-label="Progress to next rewards tier" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(tierProgress)}>
              <div className="h-full rounded-full bg-gradient-to-r from-[#1A56DB] to-[#63A2FF] transition-all" style={{ width: `${tierProgress}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-600">
              <span>{rewards.lifetimePoints.toLocaleString()} lifetime points</span>
              <span>{rewards.redeemedPoints.toLocaleString()} redeemed</span>
            </div>
          </div>
        </article>
      </section>

      {notice && (
        <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">
          {notice}
        </p>
      )}

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(230px,0.8fr)]" aria-labelledby="journey-heading">
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500" aria-hidden="true"><StarIcon className="h-6 w-6" /></span>
              <div>
                <h2 id="journey-heading" className="font-[var(--font-heading)] text-lg font-extrabold text-[#0C2D7F]">Your rewards journey</h2>
                <p className="mt-0.5 text-[11px] text-slate-600">Reach a new tier as you earn on eligible orders.</p>
              </div>
            </div>
            <p className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-[#1A56DB]">{rewards.lifetimePoints.toLocaleString()} lifetime points</p>
          </div>

          <div className="relative mt-6 px-1 sm:px-3">
            <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-5 h-1 rounded-full bg-slate-100" />
            <div aria-hidden="true" className="absolute left-[12.5%] top-5 h-1 rounded-full bg-[#1A56DB] transition-all" style={{ width: `${journeyProgress * 0.75}%` }} />
            <ol className="relative grid grid-cols-4">
              {TIERS.map((step) => {
                const reached = rewards.lifetimePoints >= step.floor;
                const current = tier.name === step.name;
                return (
                  <li key={step.name} className="flex min-w-0 flex-col items-center text-center">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full border-4 shadow-sm transition sm:h-12 sm:w-12 ${current ? `${step.tone} ring-4 ring-blue-100` : reached ? step.tone : 'border-slate-200 bg-slate-50 text-slate-300'}`}>
                      <StarIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </span>
                    <span className={`mt-2 text-[10px] font-extrabold sm:text-xs ${current ? 'text-[#0C2D7F]' : 'text-slate-700'}`}>{step.name}</span>
                    <span className="mt-0.5 text-[8px] leading-4 text-slate-500 sm:text-[10px]">{step.range} points</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="mt-4 text-center text-[10px] font-semibold text-[#1A56DB]">
            {tier.next ? `${Math.max(0, tier.ceiling - rewards.lifetimePoints)} more points to reach ${tier.next}` : 'You have reached the highest rewards tier.'}
          </p>
        </article>

        <aside className="rounded-2xl border border-blue-100 bg-gradient-to-br from-[#EAF2FF] to-[#F7FAFF] p-5 sm:p-6" aria-labelledby="how-it-works-heading">
          <h2 id="how-it-works-heading" className="font-[var(--font-heading)] text-base font-extrabold text-[#0C2D7F]">How it works</h2>
          <ol className="mt-4 space-y-4">
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1A56DB] text-xs font-extrabold text-white shadow-sm">1</span>
              <p className="text-[11px] leading-5 text-slate-700"><strong className="text-[#10234A]">Complete an order.</strong><br />Points are added after eligible orders are delivered.</p>
            </li>
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1A56DB] text-xs font-extrabold text-white shadow-sm">2</span>
              <p className="text-[11px] leading-5 text-slate-700"><strong className="text-[#10234A]">Earn 1 point per Rs. 100.</strong><br />Delivery fees and refundable rental deposits are excluded.</p>
            </li>
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1A56DB] text-xs font-extrabold text-white shadow-sm">3</span>
              <p className="text-[11px] leading-5 text-slate-700"><strong className="text-[#10234A]">Redeem your points.</strong><br />Use your reward coupon at checkout.</p>
            </li>
          </ol>
        </aside>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]" aria-labelledby="available-rewards-heading">
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-5 lg:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500" aria-hidden="true">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M20 12v8H4v-8m18-5H2v5h20V7ZM12 20V7m0 0H7.5a2.5 2.5 0 1 1 2.5-2.5C10 6 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0-2.5-2.5C14 6 12 7 12 7Z" /></svg>
              </span>
              <div>
                <h2 id="available-rewards-heading" className="font-[var(--font-heading)] text-lg font-extrabold text-[#0C2D7F]">Available rewards</h2>
                <p className="mt-0.5 text-[11px] text-slate-600">Redeem points for savings on eligible orders.</p>
              </div>
            </div>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter rewards by savings value">
              {REWARD_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={activeFilter === filter.id}
                  className={`shrink-0 rounded-full border px-3 py-2 text-[10px] font-bold transition ${activeFilter === filter.id ? 'border-[#1A56DB] bg-[#1A56DB] text-white shadow-sm' : 'border-blue-100 bg-white text-[#15356E] hover:border-blue-300 hover:bg-blue-50'}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {visibleRewards.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              {visibleRewards.map((reward) => {
                const canRedeem = rewards.availablePoints >= reward.points;
                return (
                  <article key={reward.points} className="flex flex-col overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-b from-[#F5F9FF] to-white p-2.5 shadow-[0_4px_14px_rgba(23,66,130,0.04)]">
                    <div className="relative">
                      <RewardVoucher value={reward.value} />
                      <span className="absolute right-2 top-2 rounded-full border border-amber-200 bg-white/95 px-2.5 py-1 text-[9px] font-extrabold text-[#24324A] shadow-sm">
                        <span className="text-amber-500">★</span> {reward.points.toLocaleString()} pts
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3 text-center">
                      <h3 className="font-[var(--font-heading)] text-sm font-extrabold text-[#0C2D7F]">{reward.title} coupon</h3>
                      <p className="mt-1 text-[10px] leading-4 text-slate-600">Save Rs. {reward.value.toLocaleString()} on your next eligible order.</p>
                      <p className="mt-1 text-[9px] font-medium text-slate-500">Minimum order Rs. {reward.minimum.toLocaleString()}</p>
                      <button
                        type="button"
                        disabled={!canRedeem}
                        onClick={() => redeem(reward)}
                        className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-blue-200 bg-gradient-to-r from-[#E5F0FF] to-[#CFE2FF] px-3 py-2 text-[10px] font-extrabold text-[#0C3C9C] transition hover:border-blue-400 hover:from-blue-100 hover:to-blue-200 disabled:cursor-not-allowed disabled:border-slate-200 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-500"
                      >
                        {canRedeem ? <>Redeem now <span aria-hidden="true">→</span></> : `Need ${(reward.points - rewards.availablePoints).toLocaleString()} more points`}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-600">No rewards match this filter yet.</p>
          )}
        </div>

        <aside className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#071D55] via-[#0B3D91] to-[#1A56DB] p-5 text-white shadow-md sm:p-6" aria-labelledby="plus-rewards-heading">
          <span aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[20px] border-white/10" />
          <span aria-hidden="true" className="absolute bottom-2 right-4 text-3xl text-sky-200/80">✦</span>
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-200">
              <StarIcon className="h-3.5 w-3.5" /> Membership benefits
            </span>
            <h2 id="plus-rewards-heading" className="mt-4 font-[var(--font-heading)] text-xl font-extrabold leading-tight">Earn even more with Sanjeevani Plus</h2>
            <p className="mt-2 text-[11px] leading-5 text-blue-100">Get extra savings and a reward-points multiplier on eligible orders.</p>
            <ul className="mt-4 space-y-2.5 text-[10px] font-semibold text-white/95">
              <li className="flex items-start gap-2"><span className="mt-px text-sky-200">✓</span><span>5% extra discount on medicines and wellness products</span></li>
              <li className="flex items-start gap-2"><span className="mt-px text-sky-200">✓</span><span>2× reward points with the Plus plan</span></li>
              <li className="flex items-start gap-2"><span className="mt-px text-sky-200">✓</span><span>Free delivery on orders above Rs. 499</span></li>
            </ul>
            <p className="mt-4 text-[10px] font-semibold text-blue-100">Plans from Rs. 199 for 3 months</p>
            <Link to="/plus" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[10px] font-extrabold text-[#0C3C9C] shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50">
              Explore Plus plans <span aria-hidden="true">→</span>
            </Link>
          </div>
        </aside>
      </section>

      <section className="grid gap-4 lg:grid-cols-2" aria-label="Your rewards and points history">
        <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-[var(--font-heading)] text-base font-extrabold text-[#0C2D7F]">My reward coupons</h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#1A56DB]">{activeCoupons.length} available</span>
          </div>
          {activeCoupons.length ? (
            <div className="mt-4 space-y-3">
              {activeCoupons.map((coupon) => (
                <div key={coupon.code} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-blue-200 bg-[#F7FAFF] p-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#0C2D7F]">{coupon.code}</p>
                    <p className="mt-0.5 text-[10px] text-slate-600">{coupon.description} · min. Rs. {coupon.minPurchase.toLocaleString()}</p>
                  </div>
                  <p className="text-[10px] font-semibold text-slate-500">Expires {formatDate(coupon.validUntil)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">Redeem a reward to see its coupon code here. You can apply it during checkout.</p>
          )}
        </article>

        <article id="points-activity" className="scroll-mt-24 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-[var(--font-heading)] text-base font-extrabold text-[#0C2D7F]">Points activity</h2>
            <span className="text-[10px] font-semibold text-slate-500">{rewards.history.length} entries</span>
          </div>
          {rewards.history.length ? (
            <div className="mt-3 divide-y divide-slate-100">
              {rewards.history.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{entry.description}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{formatDate(entry.date)}</p>
                  </div>
                  <span className={`shrink-0 text-xs font-extrabold tabular-nums ${entry.points > 0 ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {entry.points > 0 ? '+' : ''}{entry.points.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">Completed eligible orders will appear here when you earn points.</p>
          )}
        </article>
      </section>
    </div>
  );
}
