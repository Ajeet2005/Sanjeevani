/*
 * TrackOrderFAQ.jsx — Sanjeevani order tracking information page.
 * Purely informational: explains how order updates and tracking work in Nepal.
 */
import FaqPolicyLayout from '../../components/common/FaqPolicyLayout.jsx';
import {
  TrackHero,
  SmsGraphic,
  RiderGraphic,
  CourierGraphic,
} from '../../components/common/FaqGraphics.jsx';

const STEPS = [
  {
    title: '1. Instant SMS & Account Alerts',
    description:
      'Automated SMS and in-app updates notify you at every milestone from prescription approval to dispatch.',
    graphic: <SmsGraphic />,
  },
  {
    title: '2. Live Rider Status (Inside Valley)',
    description:
      'Once out for delivery, view live rider status and direct rider contact details in your order history.',
    graphic: <RiderGraphic />,
  },
  {
    title: '3. Partner Courier Tracking (Outside Valley)',
    description:
      'For out-of-valley deliveries, a courier airway bill (AWB) tracking number is sent via SMS upon dispatch.',
    graphic: <CourierGraphic />,
  },
];

const TABLE_COLUMNS = ['Order Status', 'What It Means', 'Typical Time'];

const TABLE_ROWS = [
  ['Order Placed', 'Your order details and payment/COD selection have been received.', 'Instant'],
  ['Pharmacist Reviewing', 'A licensed pharmacist is verifying your prescription and order details.', '15–30 Minutes'],
  ['Packed & Quality Checked', 'Items are picked, batch-verified, and sealed in hygienic packaging.', '30–60 Minutes'],
  ['Out for Delivery / Dispatched', 'Handed over to a Sanjeevani rider (Valley) or regional courier partner.', '1–3 Hrs (Valley) / 1–4 Days (Outside)'],
  ['Delivered', 'Package safely handed over and verified at your doorstep.', 'Completed'],
];

const FAQS = [
  {
    question: 'Why is my order staying on "Pharmacist Reviewing"?',
    answer:
      'This happens if an uploaded prescription is unclear or needs confirmation. Our pharmacist will call you directly to verify the prescription details.',
  },
  {
    question: 'Can I change my delivery address after placing an order?',
    answer:
      'Yes, address updates are allowed before the order status changes to "Out for Delivery" by contacting our support team.',
  },
  {
    question: 'Why did my order arrive in two separate packages?',
    answer:
      'When you order urgent medicines alongside bulky medical equipment, they are dispatched via separate specialized vehicles.',
  },
  {
    question: 'How do I track an order sent outside Kathmandu Valley?',
    answer:
      'Once your package is handed over to our regional courier partner, you receive an SMS containing the AWB tracking number. Use that number on the courier partner\'s website, or call our support team for the latest location.',
  },
];

export default function TrackOrderFAQ() {
  return (
    <FaqPolicyLayout
      pageTitle="Track Order"
      badge="SANJEEVANI CARE GUIDE"
      heroTitle="How Order Tracking Works"
      heroSubtitle="Follow every stage of your pharmacy order from licensed pharmacist verification to doorstep arrival."
      heroGraphic={<TrackHero />}
      stepsTitle="How You Stay Updated"
      steps={STEPS}
      tableTitle="Understanding Your Order Statuses"
      tableColumns={TABLE_COLUMNS}
      tableRows={TABLE_ROWS}
      faqs={FAQS}
    />
  );
}
