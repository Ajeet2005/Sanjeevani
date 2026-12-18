/*
 * FaqPolicyLayout.jsx — Shared informational layout for Sanjeevani FAQ & policy pages.
 * Official palette: Navy #1A56DB, Brand Blue #1548BE, tint #EBF2FF / #D4E4FF,
 * white surfaces, off-white canvas #F7F9FC. Purely informational: no action buttons.
 */
import { Link } from 'react-router-dom';

const NAVY = '#1A56DB';
const BLUE = '#1548BE';
const TINT = '#EBF2FF';
const TINT_BORDER = '#D4E4FF';
const LIGHT = '#D4E4FF';
const INK = '#0F172A';
const MUTED = '#475569';

function SupportBadge() {
  return (
    <span
      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
      style={{ backgroundColor: NAVY }}
      aria-hidden="true"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
        <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
      </svg>
      <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full" style={{ backgroundColor: BLUE }}>
        <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M4 0h2v4h4v2H6v4H4V6H0V4h4z" fill="#FFFFFF" />
        </svg>
      </span>
    </span>
  );
}

export default function FaqPolicyLayout({
  pageTitle,
  badge = 'SANJEEVANI CARE GUIDE',
  heroTitle,
  heroSubtitle,
  heroGraphic,
  stepsTitle,
  steps,
  tableTitle,
  tableColumns,
  tableRows,
  faqs,
}) {
  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link to="/support" className="text-[#64748B] transition-colors hover:text-[#1A56DB]">
            ← Back to Support Center
          </Link>
          <span className="mx-2 text-[#94A3B8]" aria-hidden="true">/</span>
          <span className="font-medium text-[#1A56DB]">{pageTitle}</span>
        </nav>

        {/* Hero Banner */}
        <section
          className="relative overflow-hidden rounded-2xl border p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8"
          style={{ backgroundColor: TINT, borderColor: TINT_BORDER }}
        >
          {/* Faint medical cross grid pattern */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.28]" aria-hidden="true">
            <defs>
              <pattern id="faq-cross-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M22 11h4v11h11v4H26v11h-4V26H11v-4h11z" fill={LIGHT} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#faq-cross-grid)" />
          </svg>
          {/* Organic curved wave on the right edge (footer language) */}
          <svg
            className="pointer-events-none absolute -right-16 top-0 h-full w-[70%] md:w-[48%]"
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M400 0H120C220 70 90 150 180 230c50 45 30 70 50 70h170V0z" fill="#FFFFFF" opacity="0.55" />
            <path d="M400 40H210c80 60 10 130 70 190 34 34 20 70 40 70h80V40z" fill={LIGHT} opacity="0.5" />
          </svg>

          <div className="relative z-10 min-w-0">
            <span
              className="inline-block rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest"
              style={{ backgroundColor: LIGHT, color: NAVY }}
            >
              {badge}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl" style={{ color: NAVY }}>
              {heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-base md:text-lg" style={{ color: MUTED }}>
              {heroSubtitle}
            </p>
          </div>

          <div
            className="relative z-10 flex w-full max-w-[260px] shrink-0 items-center justify-center rounded-xl border bg-white p-3 shadow-xs"
            style={{ borderColor: TINT_BORDER }}
          >
            {heroGraphic}
          </div>
        </section>

        {/* Section 1 — How It Works */}
        <section aria-labelledby="how-it-works-title">
          <h2 id="how-it-works-title" className="text-2xl font-bold tracking-tight" style={{ color: NAVY }}>
            {stepsTitle}
          </h2>
          <div className="mt-5 flex flex-col items-stretch gap-4 lg:flex-row lg:items-center">
            {steps.map((step, index) => (
              <div key={step.title} className="flex flex-1 items-center gap-4">
                <article className="flex h-full w-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="mb-4 w-full">{step.graphic}</div>
                  <h3 className="text-base font-bold" style={{ color: NAVY }}>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>
                    {step.description}
                  </p>
                </article>
                {index < steps.length - 1 && (
                  <span className="hidden shrink-0 text-2xl font-bold lg:inline" style={{ color: BLUE }} aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Section 2 — Reference Table */}
        <section aria-labelledby="reference-table-title">
          <h2 id="reference-table-title" className="text-2xl font-bold tracking-tight" style={{ color: NAVY }}>
            {tableTitle}
          </h2>
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead style={{ backgroundColor: NAVY }}>
                  <tr>
                    {tableColumns.map((col) => (
                      <th key={col} scope="col" className="whitespace-nowrap px-5 py-4 font-bold text-white">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {tableRows.map((row, rowIndex) => (
                    <tr
                      key={row[0]}
                      className={`transition-colors hover:bg-[#EBF2FF] ${rowIndex % 2 === 1 ? 'bg-[#F7F9FC]' : 'bg-white'}`}
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={`px-5 py-4 align-top ${cellIndex === 0 ? 'font-semibold' : ''}`}
                          style={{ color: cellIndex === 0 ? NAVY : MUTED }}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 3 — FAQs (accordion, same style as /plus) */}
        <section aria-labelledby="faq-title" className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: NAVY }}>
              Support
            </span>
            <h2 id="faq-title" className="mt-1 text-xl font-extrabold sm:text-2xl" style={{ color: INK }}>
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold" style={{ color: INK }}>
                  <span>{faq.question}</span>
                  <span
                    className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg font-bold transition-transform group-open:rotate-45"
                    style={{ backgroundColor: LIGHT, color: NAVY }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-xs leading-relaxed sm:text-sm" style={{ color: MUTED }}>
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom Support Notice Strip */}
        <div
          className="flex items-center gap-3 rounded-xl border p-4 text-sm"
          style={{ backgroundColor: TINT, borderColor: TINT_BORDER, color: NAVY }}
        >
          <SupportBadge />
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
