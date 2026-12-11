import { useId } from 'react';

/*
 * SanjeevaniLogo.jsx — Full brand logo (asymmetrical crossed bandages, wordmark, stethoscope swoosh & tagline)
 * Rendered in Sanjeevani's primary healthcare blue (#1A56DB) with transparent background.
 * Also exports CrossedBandagesMark so HomePreloader shares the exact emblem geometry without duplication.
 */

function BandageBody({ animated = false }) {
  return (
    <>
      {/* Starter plain white outline visible before blue border trace (animated mode only) */}
      {animated && (
        <rect
          x="-19"
          y="-52"
          width="38"
          height="104"
          rx="19"
          stroke="#FFFFFF"
          strokeWidth="4.6"
          fill="none"
        />
      )}

      {/* Outer capsule border (traces smoothly when animated=true) */}
      <rect
        x="-19"
        y="-52"
        width="38"
        height="104"
        rx="19"
        pathLength={animated ? 100 : undefined}
        stroke="currentColor"
        strokeWidth="4.4"
        strokeLinecap={animated ? 'round' : undefined}
        className={animated ? 'bandage-border-draw' : undefined}
      />

      {/* Inner gauze pad & perforation dots */}
      <g className={animated ? 'bandage-details-fade' : undefined}>
        <rect x="-11" y="-16" width="22" height="32" rx="3" fill="currentColor" />
        {/* Top perforation dots (3-4-3 grid) */}
        <circle cx="-6" cy="-39" r="1.9" fill="currentColor" />
        <circle cx="0" cy="-42" r="1.9" fill="currentColor" />
        <circle cx="6" cy="-39" r="1.9" fill="currentColor" />
        <circle cx="-8.5" cy="-32" r="1.9" fill="currentColor" />
        <circle cx="-2.8" cy="-32" r="1.9" fill="currentColor" />
        <circle cx="2.8" cy="-32" r="1.9" fill="currentColor" />
        <circle cx="8.5" cy="-32" r="1.9" fill="currentColor" />
        <circle cx="-6" cy="-25" r="1.9" fill="currentColor" />
        <circle cx="0" cy="-25" r="1.9" fill="currentColor" />
        <circle cx="6" cy="-25" r="1.9" fill="currentColor" />
        {/* Bottom perforation dots (3-4-3 grid) */}
        <circle cx="-6" cy="25" r="1.9" fill="currentColor" />
        <circle cx="0" cy="25" r="1.9" fill="currentColor" />
        <circle cx="6" cy="25" r="1.9" fill="currentColor" />
        <circle cx="-8.5" cy="32" r="1.9" fill="currentColor" />
        <circle cx="-2.8" cy="32" r="1.9" fill="currentColor" />
        <circle cx="2.8" cy="32" r="1.9" fill="currentColor" />
        <circle cx="8.5" cy="32" r="1.9" fill="currentColor" />
        <circle cx="-6" cy="39" r="1.9" fill="currentColor" />
        <circle cx="0" cy="42" r="1.9" fill="currentColor" />
        <circle cx="6" cy="39" r="1.9" fill="currentColor" />
      </g>
    </>
  );
}

/** Shared crossed bandages emblem; supports maskId & border trace animation for HomePreloader. */
export function CrossedBandagesMark({
  animated = false,
  maskId = 'sanjeevani-back-bandage-mask',
  width = 410,
}) {
  return (
    <>
      <defs>
        {/* Mask so the front bandage cleanly overlaps the shifted back bandage on any background */}
        <mask id={maskId}>
          <rect width={width} height="115" fill="white" />
          <g transform="translate(55 58) rotate(-44)">
            <rect x="-23" y="-56" width="46" height="112" rx="23" fill="black" />
          </g>
        </mask>
      </defs>

      {/* Back Bandage (shifted up-right so both bandages remain clearly distinct) */}
      <g mask={`url(#${maskId})`}>
        <g transform="translate(76 47) rotate(45)">
          <BandageBody animated={animated} />
        </g>
      </g>

      {/* Front Bandage (top-left to bottom-right) */}
      <g transform="translate(55 58) rotate(-44)">
        {/* Tapered crescent accent along the bottom-left edge */}
        <path
          d="M -26 4 C -27 19, -24 31, -14 40 C -21 29, -23 18, -26 4 Z"
          fill="currentColor"
          className={animated ? 'bandage-details-fade' : undefined}
        />
        <BandageBody animated={animated} />
      </g>
    </>
  );
}

export default function SanjeevaniLogo({ className = 'h-12 sm:h-14 w-auto' }) {
  const maskId = `sanjeevani-back-bandage-mask-${useId().replace(/:/g, '')}`;

  return (
    <svg
      viewBox="0 0 410 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-[var(--color-primary)] ${className}`}
      role="img"
      aria-label="Sanjeevani — Medicine and Equipments"
    >
      <CrossedBandagesMark maskId={maskId} width={410} />

      {/* ─── Wordmark: "Sanjeevani" ─── */}
      <text
        x="126"
        y="62"
        fill="currentColor"
        fontFamily="'Plus Jakarta Sans', 'Nunito', 'Arial Rounded MT Bold', sans-serif"
        fontWeight="900"
        fontSize="44"
        letterSpacing="-0.5"
      >
        Sanjeevani
      </text>

      {/* ─── Stethoscope & Curved Tube Underline (spaced cleanly after "i") ─── */}
      <circle cx="381" cy="22" r="2.8" fill="currentColor" />
      <circle cx="393" cy="22" r="2.8" fill="currentColor" />
      <path
        d="M 381 22 C 373 24, 373 51, 387 51 C 401 51, 401 24, 393 22"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 387 51 C 387 77, 360 81, 323 77 C 263 71, 180 73, 125 83"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ─── Tagline: "Medicine and Equipments" ─── */}
      <text
        x="129"
        y="106"
        fill="currentColor"
        fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
        fontWeight="700"
        fontStyle="italic"
        fontSize="19"
        letterSpacing="0.1"
      >
        Medicine and Equipments
      </text>
    </svg>
  );
}
