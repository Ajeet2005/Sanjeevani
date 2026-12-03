/*
 * AuthShell.jsx — Shared Split-Screen Authentication Container
 * Renders across all 6 role screens:
 * - Full-bleed softly blurred ambient backdrop derived from each page's photograph & color tone
 * - Centered, well-proportioned split card (max-w-[1060px])
 * - Left: Crisp unblurred photograph, official #1A56DB blue SanjeevaniLogo, bold headline, italic subtitle
 * - Right: Clean form panel with optional Login/Register tabs and Sanjeevani blue controls
 */
import { Link } from 'react-router-dom';
import SanjeevaniLogo from '../common/SanjeevaniLogo.jsx';

export default function AuthShell({
  image,
  imageAlt,
  headline,
  subtitle,
  tabs = [],
  brightTopLeft = false,
  children,
}) {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden bg-slate-100">
      {/* ─── Subtle Depth-of-Field Backdrop Matching Screen Photo & Color Tone ─── */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover scale-105 blur-[6px] opacity-90 pointer-events-none select-none ${
          brightTopLeft ? '-scale-x-105' : ''
        }`}
      />
      <div
        className="absolute inset-0 bg-slate-900/15 pointer-events-none"
        aria-hidden="true"
      />

      {/* ─── Centered Split Authentication Card (seamless borderless edges) ─── */}
      <div className="relative z-10 w-full max-w-[1060px] bg-white rounded-3xl shadow-[0_28px_80px_rgba(8,31,95,0.22)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* ─── Left Photographic Branding Panel ─── */}
        <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[300px] lg:min-h-[580px] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-hidden bg-[#081F5F]">
          <img
            src={image}
            alt={imageAlt}
            className={`absolute inset-0 w-full h-full object-cover object-center ${
              brightTopLeft ? '-scale-x-100' : ''
            }`}
          />

          {/* Subtle top-left daylight lift (for Vendor/Admin) + bottom readability scrim */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: brightTopLeft
                ? 'radial-gradient(ellipse 65% 42% at 18% 12%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.35) 55%, transparent 100%), linear-gradient(180deg, transparent 42%, rgba(8,31,95,0.82) 100%)'
                : 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(8,31,95,0.04) 38%, rgba(8,31,95,0.82) 100%)',
            }}
          />

          {/* Top: Clean Official Sanjeevani Blue Logo (no box, no brushy effect) */}
          <div className="relative z-10">
            <Link
              to="/"
              aria-label="Sanjeevani — Home"
              className="inline-flex items-center"
            >
              <SanjeevaniLogo className="h-10 sm:h-12 w-auto" />
            </Link>
          </div>

          {/* Bottom: Bold Headline + Italic Subtitle */}
          <div className="relative z-10 mt-10 lg:mt-0 max-w-md">
            <h1 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-extrabold text-white font-[var(--font-heading)] leading-tight tracking-tight drop-shadow-sm">
              {headline}
            </h1>
            <p className="text-sm sm:text-base text-blue-100/95 italic mt-2 leading-relaxed drop-shadow-xs">
              {subtitle}
            </p>
          </div>
        </div>

        {/* ─── Right Authentication Form Panel (tabs aligned on same top line) ─── */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-9 lg:p-10 flex flex-col">
          {tabs.length > 0 && (
            <div className="grid grid-cols-2 border-b border-gray-200 mb-6 flex-shrink-0" role="tablist">
              {tabs.map((tab) => (
                <Link
                  key={tab.label}
                  to={tab.to}
                  role="tab"
                  aria-selected={tab.active}
                  className={`pb-3 text-center text-sm font-bold transition-colors border-b-2 -mb-px ${tab.active
                    ? 'text-[var(--color-primary)] border-[var(--color-primary)]'
                    : 'text-gray-400 border-transparent hover:text-gray-700'
                    }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          )}

          <div className="flex-1 flex flex-col justify-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
