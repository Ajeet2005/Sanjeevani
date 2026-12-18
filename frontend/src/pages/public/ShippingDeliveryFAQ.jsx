/*
 * ShippingDeliveryFAQ.jsx — Sanjeevani Shipping & Delivery information page.
 * Purely informational: explains how pharmacy delivery works across Nepal.
 */
import FaqPolicyLayout from '../../components/common/FaqPolicyLayout.jsx';
import {
  ShippingHero,
  PrescriptionCheckGraphic,
  ColdChainGraphic,
  DoorstepGraphic,
} from '../../components/common/FaqGraphics.jsx';

const STEPS = [
  {
    title: '1. Order & Prescription Check',
    description:
      'Licensed pharmacists verify uploaded prescriptions and confirm stock availability within 30 minutes.',
    graphic: <PrescriptionCheckGraphic />,
  },
  {
    title: '2. Hygienic & Cold-Chain Packing',
    description:
      'Medicines are sealed in tamper-proof packs, using insulated ice-boxes for temperature-sensitive items like insulin.',
    graphic: <ColdChainGraphic />,
  },
  {
    title: '3. Doorstep Delivery & Verification',
    description:
      'Riders deliver directly to your address and verify handover via OTP or signature.',
    graphic: <DoorstepGraphic />,
  },
];

const TABLE_COLUMNS = ['Region / Zone', 'Estimated Time', 'Delivery Fee', 'Cold-Chain & Equipment'];

const TABLE_ROWS = [
  ['Kathmandu Valley (Inside Ring Road)', 'Same-Day (2–4 Hours)', 'Rs. 50 (Free above Rs. 1,000)', 'Available (Same-Day)'],
  ['Kathmandu Valley (Outside Ring Road)', 'Same-Day / Next-Day (Within 24 Hrs)', 'Rs. 80 (Free above Rs. 1,500)', 'Available'],
  ['Major Cities (Pokhara, Chitwan, Butwal, Biratnagar, Dharan)', '1–2 Business Days', 'Rs. 120 (Free above Rs. 2,500)', 'Selected Hubs Only'],
  ['Rest of Nepal (Regional & Rural Areas)', '3–5 Business Days', 'Rs. 150', 'Standard Packaging Only'],
];

const FAQS = [
  {
    question: 'What happens if I am unavailable during delivery?',
    answer:
      'Our delivery rider calls twice upon arrival; if unreachable, a free re-attempt is scheduled for the next business day.',
  },
  {
    question: 'How is heavy medical equipment delivered?',
    answer:
      'Rented hospital beds, wheelchairs, and oxygen concentrators are delivered and set up on-site by trained technicians.',
  },
  {
    question: 'Are there extra fees for Cash on Delivery (COD)?',
    answer:
      'No, there is zero extra surcharge for Cash on Delivery across Nepal. Khalti wallet and bank transfers are also supported.',
  },
  {
    question: 'How are cold-chain medicines kept safe?',
    answer:
      'Temperature-sensitive items like insulin and vaccines are transported in validated insulated ice-boxes maintaining 2°C–8°C.',
  },
];

export default function ShippingDeliveryFAQ() {
  return (
    <FaqPolicyLayout
      pageTitle="Shipping & Delivery"
      badge="SANJEEVANI CARE GUIDE"
      heroTitle="Shipping & Delivery Information"
      heroSubtitle="Fast, temperature-controlled, and reliable doorstep delivery of medicines and medical equipment across Nepal."
      heroGraphic={<ShippingHero />}
      stepsTitle="How Shipping & Delivery Works"
      steps={STEPS}
      tableTitle="Delivery Timelines & Charges by Location"
      tableColumns={TABLE_COLUMNS}
      tableRows={TABLE_ROWS}
      faqs={FAQS}
    />
  );
}
