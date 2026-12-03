/*
 * AuthShell.jsx — Shared Split-Screen Authentication Container
 * Preserves the approved Sanjeevani auth layout:
 * - Left: Full-bleed role-specific realistic photograph with subtle readability scrim,
 *   official transparent SanjeevaniLogo (in white), bold headline, and italic subtitle.
 * - Right: Well-proportioned form panel with optional Login/Register tabs and clean Sanjeevani blue (#1A56DB) controls.
 */
import { Link } from 'react-router-dom';
import SanjeevaniLogo from '../common/SanjeevaniLogo.jsx';

export default function AuthShell({
  image,
  imageAlt,
  headline,
  subtitle,
  tabs = [],
  children,
}) {
  return (
    <div className="min-h-screen bg-[#F3F7FE] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1060px] bg-white rounded-3xl shadow-[0_24px_64px_rgba(8,31,95,0.10)] border border-blue-100/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* ─── Left Photographic Branding Panel ─── */}
        <div className="lg:col-span-6 relative min-h-[250px] sm:min-h-[300px] lg:min-h-[620px] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-hidden bg-[#081F5F]">
          <img
            src={image}
            alt={imageAlt}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />

          {/* Subtle gradient scrims at top and bottom for crisp white text contrast without muting the photo */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,31,95,0.62) 0%, rgba(8,31,95,0.10) 42%, rgba(8,31,95,0.82) 100%)',
            }}
          />

          {/* Top: Official Sanjeevani Logo */}
          <div className="relative z-10">
            <Link to="/" aria-label="Sanjeevani — Home" className="inline-flex items-center">
              <SanjeevaniLogo className="!text-white h-9 sm:h-11 w-auto drop-shadow-sm" />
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

        {/* ─── Right Authentication Form Panel ─── */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-9 lg:p-11 flex flex-col justify-center">
          {tabs.length > 0 && (
            <div className="grid grid-cols-2 border-b border-gray-200 mb-6" role="tablist">
              {tabs.map((tab) => (
                <Link
                  key={tab.label}
                  to={tab.to}
                  role="tab"
                  aria-selected={tab.active}
                  className={`pb-3 text-center text-sm font-bold transition-colors border-b-2 -mb-px ${
                    tab.active
                      ? 'text-[var(--color-primary)] border-[var(--color-primary)]'
                      : 'text-gray-400 border-transparent hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
