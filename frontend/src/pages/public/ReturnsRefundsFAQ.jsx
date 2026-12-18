/*
 * ReturnsRefundsFAQ.jsx — Sanjeevani Returns & Refunds policy page.
 * Purely informational: explains return eligibility and refund timelines in Nepal.
 */
import FaqPolicyLayout from '../../components/common/FaqPolicyLayout.jsx';
import {
  ReturnsHero,
  ReportGraphic,
  PickupGraphic,
  RefundGraphic,
} from '../../components/common/FaqGraphics.jsx';

const STEPS = [
  {
    title: '1. Check Eligibility & Report',
    description:
      'Verify your item meets our 7-day return condition and report damaged, expired, or wrong items within 48 hours of delivery.',
    graphic: <ReportGraphic />,
  },
  {
    title: '2. Free Doorstep Pickup',
    description:
      'Once approved by our pharmacy team, a Sanjeevani rider collects the sealed package from your doorstep at no cost.',
    graphic: <PickupGraphic />,
  },
  {
    title: '3. Quality Check & Refund',
    description:
      'After warehouse verification, refunds are issued to your Khalti wallet, bank account, or original payment method within 24–48 hours.',
    graphic: <RefundGraphic />,
  },
];

const TABLE_COLUMNS = ['Product Category', 'Return Window', 'Condition Required', 'Refund Method & Timeline'];

const TABLE_ROWS = [
  ['OTC Medicines & Supplements', '7 Days from Delivery', 'Unopened, factory-sealed original packaging with intact batch/expiry label', 'Khalti Wallet / Bank Transfer (24–48 hrs)'],
  ['Prescription Drugs', 'Non-Returnable (Unless Damaged/Expired/Wrong Item)', 'Reported within 24 hrs of delivery with original seal unbroken', 'Immediate Replacement or Full Refund'],
  ['Medical Devices (BP Monitors, Oximeters)', '7 Days from Delivery', 'Unused, undamaged, with original box, manual, and warranty card', 'Khalti / Bank Transfer / Store Credit'],
  ['Equipment Rentals', 'Flexible Rental Duration', 'Subject to rental agreement inspection; normal wear and tear allowed', 'Security Deposit Refunded via Khalti in 24 hrs'],
  ['Cold-Chain & Hygiene Items (Insulin, Injections)', 'Non-Returnable', 'Restricted under medical safety and temperature regulations', 'Non-Refundable (Unless damaged in transit)'],
];

const FAQS = [
  {
    question: 'How are Cash on Delivery (COD) orders refunded?',
    answer:
      'COD refunds are transferred directly to your Khalti wallet or nominated Nepali bank account within 24–48 hours after quality check.',
  },
  {
    question: 'Can I return a partially used strip of tablets?',
    answer:
      'No. Under Nepal pharmacy safety guidelines, partially cut, opened, or unsealed medicine strips cannot be returned.',
  },
  {
    question: 'Are original delivery fees refunded?',
    answer:
      'Delivery charges are refunded in full if the return is due to a damaged, expired, or incorrect item dispatched by Sanjeevani.',
  },
  {
    question: 'How do equipment rental deposit refunds work?',
    answer:
      'Once our technician collects and inspects the rented equipment, your security deposit is refunded via Khalti within 24 hours.',
  },
];

export default function ReturnsRefundsFAQ() {
  return (
    <FaqPolicyLayout
      pageTitle="Returns & Refunds"
      badge="SANJEEVANI CARE GUIDE"
      heroTitle="Returns & Refunds Policy"
      heroSubtitle="Clear 7-day return guidelines, free doorstep pickup across Nepal, and fast refunds via Khalti or bank transfer."
      heroGraphic={<ReturnsHero />}
      stepsTitle="How the Return Process Works"
      steps={STEPS}
      tableTitle="Return Eligibility by Product Category"
      tableColumns={TABLE_COLUMNS}
      tableRows={TABLE_ROWS}
      faqs={FAQS}
    />
  );
}
