/*
 * SubscriptionPage.jsx — My Subscription (/account/subscription)
 * Shows Sanjeevani Plus membership plan, benefits, Khalti billing info, and renew/cancel controls.
 */
import { Link } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useCurrency } from '../../context/currencyStore.js';

export default function SubscriptionPage() {
  const { account, updateSubscriptionStatus } = useAccount();
  const { formatPrice } = useCurrency();
  const { subscription } = account;

  const isActive = subscription.status === 'Active';

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          My Subscription
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Manage your Sanjeevani Plus membership benefits and renewal preferences.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold text-gray-900 font-[var(--font-heading)]">
                {subscription.planName}
              </h2>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-gray-100 text-gray-600 border-gray-200'
                }`}
              >
                {subscription.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {subscription.billingCycle} Plan · {formatPrice(subscription.priceNpr)} / year · {subscription.paymentMethod}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {isActive ? `Next renewal on ${subscription.renewalDate}` : `Expires on ${subscription.renewalDate}`}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {isActive ? (
              <button
                type="button"
                onClick={() => updateSubscriptionStatus('Cancelled')}
                className="px-4 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Cancel Renewal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => updateSubscriptionStatus('Active')}
                className="px-4 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold cursor-pointer"
              >
                Reactivate Plus
              </button>
            )}
            <Link
              to="/plus"
              className="px-4 py-2 rounded-xl border border-gray-200 hover:border-[var(--color-primary)] text-xs font-bold text-gray-700 hover:text-[var(--color-primary)]"
            >
              View Plan Details
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-3">
            Included Member Benefits
          </h3>
          <ul className="space-y-2.5">
            {subscription.benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-700">
                <span className="w-5 h-5 rounded-full bg-blue-50 text-[var(--color-primary)] flex items-center justify-center text-xs font-bold flex-shrink-0">
                  ✓
                </span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
