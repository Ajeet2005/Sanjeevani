/* Prescription upload callout for the homepage. */
import { Link } from 'react-router-dom';

export default function PrescriptionCtaBand() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-label="Upload Prescription">
      <div className="group relative flex min-h-[250px] select-none flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl border border-blue-400/20 p-7 text-white shadow-xl sm:p-12 md:flex-row">
        <img
          src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=1400&auto=format&fit=crop&q=80"
          alt="Healthcare professional reviewing a prescription"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#072B84]/90 via-[#0B3AA4]/90 to-[#09328E]/90" aria-hidden="true" />

        <div className="z-10 w-full max-w-2xl flex-1 text-center md:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-bold text-white shadow-xs backdrop-blur-md">
            <span aria-hidden="true">℞</span>
            <span>RESTRICTED MEDICINES SAFETY FIRST</span>
          </div>
          <h2 className="font-[var(--font-heading)] text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Have a Doctor’s Prescription?
          </h2>
          <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-white/90 sm:text-sm md:text-base">
            Upload a clear prescription to request eligible prescription medicines.
          </p>
        </div>

        <div className="z-10 flex flex-shrink-0 items-center">
          <Link
            to="/upload-prescription"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-xs font-black text-[#1A56DB] shadow-xl transition-all duration-200 hover:scale-105 hover:bg-blue-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A56DB] sm:text-sm"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span>Upload Prescription Now</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
