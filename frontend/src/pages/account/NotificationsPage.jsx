/*
 * NotificationsPage.jsx — Notification Preferences (/account/notifications)
 */
import { useAccount } from '../../context/accountStore.js';

const NOTIFICATION_OPTIONS = [
  {
    key: 'orderUpdates',
    title: 'Medicine Order Updates',
    desc: 'Receive dispatch, pharmacist verification, and delivery status alerts.',
  },
  {
    key: 'rentalReminders',
    title: 'Equipment Rental & Pickup Alerts',
    desc: 'Get reminders before rental end dates and refundable deposit clearance updates.',
  },
  {
    key: 'refillAlerts',
    title: 'Prescription Refill Reminders',
    desc: 'Timely reminders when your regular medicine packs are due for a refill.',
  },
  {
    key: 'promoOffers',
    title: 'Promotions & Khalti Cashback Offers',
    desc: 'Seasonal health deals and promo codes from Sanjeevani.',
  },
  {
    key: 'smsAlerts',
    title: 'SMS Notifications (+977)',
    desc: 'Receive urgent delivery and OTP alerts via SMS.',
  },
  {
    key: 'emailDigest',
    title: 'Email Receipts & Health Journal',
    desc: 'Invoice copies and curated health guides delivered to your inbox.',
  },
];

export default function NotificationsPage() {
  const { account, updateNotifications } = useAccount();
  const { notifications } = account;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          Notification Preferences
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Choose how Sanjeevani notifies you about orders, rentals, and account activity.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs divide-y divide-gray-100">
        {NOTIFICATION_OPTIONS.map((opt) => {
          const enabled = Boolean(notifications[opt.key]);
          return (
            <div key={opt.key} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-gray-900">{opt.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={opt.title}
                onClick={() => updateNotifications(opt.key, !enabled)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer ${
                  enabled ? 'bg-[var(--color-primary)]' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
