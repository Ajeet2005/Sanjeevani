/*
 * SupportCenterPage.jsx — Sanjeevani Support Center (/support).
 * Small hub that links to the informational FAQ & policy pages.
 */
import { Link } from 'react-router-dom';

const GUIDES = [
  {
    title: 'Shipping & Delivery',
    description: 'Delivery timelines, charges by location, cold-chain packing, and doorstep handover.',
    to: '/shipping-delivery',
  },
  {
    title: 'Returns & Refunds',
    description: '7-day return eligibility, free doorstep pickup, and refund timelines via Khalti or bank transfer.',
    to: '/returns-refunds',
  },
  {
    title: 'Track Order',
    description: 'How order statuses work, SMS alerts, live rider status, and courier AWB tracking.',
    to: '/track-order',
  },
];

export default function SupportCenterPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="rounded-2xl border border-[#D4E4FF] bg-[#EBF2FF] p-6 md:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-[#1A56DB] md:text-4xl">
            Support Center
          </h1>
          <p className="mt-4 max-w-xl text-base text-[#475569] md:text-lg">
            Find clear answers about delivery, returns, refunds, and order tracking across Nepal.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {GUIDES.map((guide) => (
            <Link
              key={guide.to}
              to={guide.to}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-[#1A56DB]"
            >
              <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#1A56DB]">
                {guide.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">{guide.description}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-[#1A56DB]">
                Read guide →
              </span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#D4E4FF] bg-[#EBF2FF] p-4 text-sm text-[#0F172A]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A56DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          <p>
            Need urgent assistance? Reach our 24/7 Support Team at{' '}
            <a href="tel:+97715970432" className="font-semibold text-[#1548BE] hover:underline">
              +977-1-5970432
            </a>{' '}
            or email{' '}
            <a href="mailto:support@sanjeevani.com" className="font-semibold text-[#1548BE] hover:underline">
              support@sanjeevani.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
