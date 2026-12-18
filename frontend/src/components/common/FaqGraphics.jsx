/*
 * FaqGraphics.jsx — Custom multi-layered SVG illustrations for the Sanjeevani
 * FAQ & policy pages (Shipping & Delivery, Returns & Refunds, Track Order).
 * Palette: #1A56DB, #1548BE, #4B83ED, #D4E4FF, #FFFFFF.
 */
const NAVY = '#1A56DB';
const BLUE = '#1548BE';
const MID = '#4B83ED';
const LIGHT = '#D4E4FF';
const WHITE = '#FFFFFF';

function Cross({ x, y, s = 1, fill = WHITE }) {
  return (
    <path
      d={`M${x - 3 * s} ${y - 9 * s}h${6 * s}v${6 * s}h${6 * s}v${6 * s}h${-6 * s}v${6 * s}h${-6 * s}v${-6 * s}h${-6 * s}v${-6 * s}h${6 * s}z`}
      fill={fill}
    />
  );
}

/* ═══════════════ HERO SCENES (240 × 180) ═══════════════ */

export function ShippingHero() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="Cold-chain medicine box, thermometer, and Nepal delivery route">
      {/* soft ground + backdrop */}
      <ellipse cx="120" cy="158" rx="96" ry="12" fill={LIGHT} />
      <rect x="26" y="26" width="188" height="120" rx="18" fill={LIGHT} opacity="0.55" />

      {/* dashed delivery route */}
      <path d="M28 128c28-36 58 8 86-24 22-25 52 6 98-38" fill="none" stroke={MID} strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
      <circle cx="28" cy="128" r="6" fill={WHITE} stroke={BLUE} strokeWidth="3" />
      {/* route pin */}
      <g transform="translate(196 50)">
        <path d="M8 26S22 12.5 22 7A8 8 0 1 0-6 7c0 5.5 14 19 14 19z" fill={NAVY} />
        <circle cx="8" cy="7" r="3.2" fill={WHITE} />
      </g>

      {/* insulated cold-chain box */}
      <g transform="translate(82 48)">
        <rect x="-6" y="-8" width="92" height="82" rx="12" fill={NAVY} />
        <rect x="0" y="0" width="80" height="66" rx="10" fill={BLUE} />
        {/* lid seam */}
        <rect x="-6" y="4" width="92" height="10" fill={MID} opacity="0.65" />
        {/* handle */}
        <path d="M26 -14h28a6 6 0 0 1 6 6v4H20v-4a6 6 0 0 1 6-6z" fill={NAVY} />
        <rect x="28" y="-10" width="24" height="5" rx="2.5" fill={LIGHT} />
        {/* cross shield */}
        <path d="M40 26l20 7v14c0 13-9 22-20 26-11-4-20-13-20-26V33l20-7z" fill={WHITE} />
        <Cross x={40} y={46} s={1.05} fill={NAVY} />
        {/* ice crystals */}
        <path d="M11 44h9M15.5 39.5v9M4 56l5 5M9 56l-5 5" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M69 44h9M73.5 39.5v9M62 56l5 5M67 56l-5 5" stroke={LIGHT} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </g>

      {/* thermometer gauge */}
      <g transform="translate(178 78)">
        <rect x="0" y="0" width="26" height="64" rx="13" fill={WHITE} stroke={BLUE} strokeWidth="2.5" />
        <rect x="8" y="10" width="10" height="38" rx="5" fill={LIGHT} />
        <rect x="8" y="26" width="10" height="22" rx="5" fill={BLUE} />
        <circle cx="13" cy="50" r="8" fill={BLUE} />
        <circle cx="13" cy="50" r="3" fill={WHITE} />
        <path d="M19 16h4M19 24h4M19 32h4M19 40h4" stroke={MID} strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* small cross accents */}
      <Cross x={46} y={40} s={0.7} fill={MID} />
      <Cross x={214} y={116} s={0.7} fill={MID} />
    </svg>
  );
}

export function ReturnsHero() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="Pharmacy parcel with return arrow, quality shield, and refund coin">
      <ellipse cx="120" cy="158" rx="96" ry="12" fill={LIGHT} />
      <rect x="26" y="26" width="188" height="120" rx="18" fill={LIGHT} opacity="0.55" />

      {/* circular return arrow */}
      <path d="M120 34a52 52 0 1 1-46 27" fill="none" stroke={MID} strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" />
      <path d="M66 44l8 20 20-9" fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

      {/* parcel */}
      <g transform="translate(74 58)">
        <path d="M0 18L46 0l46 18v60L46 96 0 78V18z" fill={WHITE} stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
        <path d="M0 18l46 18 46-18" fill="none" stroke={NAVY} strokeWidth="3" strokeLinejoin="round" />
        <path d="M46 36v60" stroke={NAVY} strokeWidth="3" />
        {/* tape */}
        <path d="M23 9l46 18v12L23 21z" fill={LIGHT} stroke={MID} strokeWidth="1.5" />
        {/* label */}
        <rect x="54" y="52" width="30" height="20" rx="3" fill={LIGHT} />
        <path d="M59 59h20M59 65h13" stroke={BLUE} strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* quality-check shield */}
      <g transform="translate(34 92)">
        <path d="M20 0l20 7v15c0 14-9 23-20 27C9 45 0 36 0 22V7l20-7z" fill={BLUE} />
        <path d="M11 22l6 6 12-12" fill="none" stroke={WHITE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* rupee refund coin */}
      <g transform="translate(184 96)">
        <circle cx="18" cy="18" r="18" fill={NAVY} />
        <circle cx="18" cy="18" r="14" fill="none" stroke={LIGHT} strokeWidth="2" strokeDasharray="3 3" />
        <text x="18" y="24" textAnchor="middle" fontSize="16" fontWeight="700" fill={WHITE} fontFamily="Arial, sans-serif">₹</text>
      </g>

      <Cross x={52} y={48} s={0.7} fill={MID} />
      <Cross x={212} y={56} s={0.7} fill={MID} />
    </svg>
  );
}

export function TrackHero() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="Phone tracking screen with delivery route, rider, and courier">
      <ellipse cx="120" cy="158" rx="96" ry="12" fill={LIGHT} />
      <rect x="26" y="26" width="188" height="120" rx="18" fill={LIGHT} opacity="0.55" />

      {/* phone */}
      <g transform="translate(40 26)">
        <rect x="0" y="0" width="76" height="130" rx="14" fill={NAVY} />
        <rect x="6" y="12" width="64" height="100" rx="8" fill={WHITE} />
        <rect x="28" y="5" width="20" height="4" rx="2" fill={MID} />
        {/* map blocks */}
        <rect x="12" y="22" width="22" height="16" rx="3" fill={LIGHT} />
        <rect x="42" y="22" width="22" height="26" rx="3" fill={LIGHT} />
        <rect x="12" y="46" width="22" height="26" rx="3" fill={LIGHT} />
        <rect x="42" y="62" width="22" height="18" rx="3" fill={LIGHT} />
        <path d="M18 24c0 18 14 16 14 34s14 12 14 24" fill="none" stroke={BLUE} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
        <circle cx="18" cy="24" r="4.5" fill={BLUE} />
        <path d="M46 89s7-7.5 7-12a7 7 0 1 0-14 0c0 4.5 7 12 7 12z" fill={NAVY} />
        <circle cx="46" cy="77" r="2.4" fill={WHITE} />
        <rect x="18" y="118" width="40" height="5" rx="2.5" fill={MID} />
      </g>

      {/* live route + rider */}
      <path d="M132 118c22-12 12-42 38-48 18-4 26 12 44 2" fill="none" stroke={MID} strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
      <g transform="translate(128 86)">
        <circle cx="24" cy="24" r="24" fill={BLUE} />
        {/* rider helmet + body */}
        <circle cx="24" cy="16" r="7" fill={WHITE} />
        <path d="M13 34c0-8 5-13 11-13s11 5 11 13" fill={WHITE} />
        <Cross x={24} y={29} s={0.62} fill={BLUE} />
      </g>
      {/* courier van */}
      <g transform="translate(176 96)">
        <rect x="0" y="8" width="36" height="22" rx="4" fill={NAVY} />
        <path d="M36 14h10l8 9v7H36V14z" fill={BLUE} />
        <circle cx="11" cy="32" r="5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <circle cx="43" cy="32" r="5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <Cross x={17} y={19} s={0.6} fill={WHITE} />
      </g>

      {/* SMS bubble */}
      <g transform="translate(148 30)">
        <rect x="0" y="0" width="66" height="30" rx="10" fill={WHITE} stroke={BLUE} strokeWidth="2.5" />
        <path d="M14 30l0 9 12-9" fill={WHITE} stroke={BLUE} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="14" y="30" width="12" height="3" fill={WHITE} />
        <path d="M10 11h46M10 19h30" stroke={MID} strokeWidth="2.6" strokeLinecap="round" />
      </g>

      <Cross x={122} y={38} s={0.7} fill={MID} />
    </svg>
  );
}

/* ═══════════════ STEP MINI-ILLUSTRATIONS (160 × 72) ═══════════════ */

function StepFrame({ children }) {
  return (
    <svg viewBox="0 0 160 72" className="w-full h-auto" aria-hidden="true">
      <rect x="0.5" y="0.5" width="159" height="71" rx="10" fill={LIGHT} fillOpacity="0.55" stroke={LIGHT} />
      {children}
    </svg>
  );
}

export function PrescriptionCheckGraphic() {
  return (
    <StepFrame>
      <g transform="translate(46 12)">
        <rect x="0" y="4" width="44" height="52" rx="6" fill={WHITE} stroke={NAVY} strokeWidth="2.5" />
        <rect x="12" y="0" width="20" height="8" rx="3" fill={NAVY} />
        <path d="M9 20h26M9 29h20M9 38h14" stroke={MID} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="translate(76 34)">
        <circle cx="14" cy="14" r="14" fill={BLUE} />
        <path d="M8 14l4.5 4.5L21 10" fill="none" stroke={WHITE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(22 20)">
        <path d="M10 0l10 4v8c0 7-4.5 11.5-10 13.5C4.5 23.5 0 19 0 12V4l10-4z" fill={NAVY} />
        <Cross x={10} y={11} s={0.62} fill={WHITE} />
      </g>
      <Cross x={136} y={26} s={0.7} fill={MID} />
    </StepFrame>
  );
}

export function ColdChainGraphic() {
  return (
    <StepFrame>
      <g transform="translate(24 16)">
        <rect x="0" y="10" width="54" height="40" rx="8" fill={NAVY} />
        <rect x="4" y="18" width="46" height="28" rx="6" fill={BLUE} />
        <rect x="16" y="2" width="22" height="10" rx="4" fill={BLUE} />
        <Cross x={27} y={32} s={0.8} fill={WHITE} />
      </g>
      <g transform="translate(88 12)">
        <rect x="0" y="0" width="18" height="48" rx="9" fill={WHITE} stroke={BLUE} strokeWidth="2.2" />
        <rect x="5.5" y="8" width="7" height="18" rx="3.5" fill={BLUE} />
        <circle cx="9" cy="36" r="6" fill={BLUE} />
        <path d="M14 12h4M14 20h4M14 28h4" stroke={MID} strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <path d="M120 26l8 8M128 26l-8 8M124 22v16" stroke={MID} strokeWidth="2.2" strokeLinecap="round" />
      <Cross x={142} y={42} s={0.65} fill={MID} />
    </StepFrame>
  );
}

export function DoorstepGraphic() {
  return (
    <StepFrame>
      <g transform="translate(20 18)">
        <path d="M0 16L22 0l22 16v34H0V16z" fill={NAVY} />
        <rect x="13" y="26" width="18" height="24" rx="2" fill={LIGHT} />
        <circle cx="27" cy="39" r="1.8" fill={NAVY} />
      </g>
      <g transform="translate(84 22)">
        <rect x="0" y="8" width="38" height="24" rx="5" fill={BLUE} />
        <path d="M38 15h10l8 9v8H38V15z" fill={MID} />
        <circle cx="11" cy="34" r="5.5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <circle cx="45" cy="34" r="5.5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <Cross x={19} y={20} s={0.68} fill={WHITE} />
      </g>
      <g transform="translate(68 18)">
        <circle cx="10" cy="10" r="10" fill={WHITE} stroke={BLUE} strokeWidth="2.2" />
        <path d="M6 10l3 3 5-5.5" fill="none" stroke={BLUE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </StepFrame>
  );
}

export function ReportGraphic() {
  return (
    <StepFrame>
      <g transform="translate(24 14)">
        <rect x="0" y="0" width="40" height="46" rx="6" fill={WHITE} stroke={NAVY} strokeWidth="2.5" />
        <rect x="10" y="8" width="20" height="5" rx="2.5" fill={LIGHT} />
        <path d="M9 22h22M9 30h14" stroke={MID} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="28" cy="36" r="10" fill={BLUE} />
        <path d="M28 30v7M28 41h.01" stroke={WHITE} strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <g transform="translate(88 26)">
        <circle cx="16" cy="16" r="16" fill={LIGHT} stroke={BLUE} strokeWidth="2.5" />
        <path d="M16 8v8l6 4" fill="none" stroke={BLUE} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Cross x={132} y={24} s={0.7} fill={MID} />
    </StepFrame>
  );
}

export function PickupGraphic() {
  return (
    <StepFrame>
      <g transform="translate(20 28)">
        <path d="M0 12L42 0v34L0 44V12z" fill={WHITE} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M0 12l42-12v10L0 22V12z" fill={LIGHT} stroke={NAVY} strokeWidth="2" />
        <path d="M22 30l8 8M30 30l-8 8" stroke={BLUE} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g transform="translate(92 22)">
        <circle cx="16" cy="16" r="16" fill={BLUE} />
        <path d="M8 16a8 8 0 1 0 3-6.2" fill="none" stroke={WHITE} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M8 7v5h5" fill="none" stroke={WHITE} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(124 38)">
        <circle cx="14" cy="14" r="12" fill={NAVY} />
        <Cross x={14} y={14} s={0.7} fill={WHITE} />
      </g>
    </StepFrame>
  );
}

export function RefundGraphic() {
  return (
    <StepFrame>
      <g transform="translate(24 22)">
        <path d="M18 0l18 6v13c0 13-8 21-18 25C8 40 0 32 0 19V6l18-6z" fill={NAVY} />
        <path d="M10 20l6 6 11-11" fill="none" stroke={WHITE} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(84 22)">
        <circle cx="20" cy="20" r="20" fill={BLUE} />
        <circle cx="20" cy="20" r="15" fill="none" stroke={LIGHT} strokeWidth="2" strokeDasharray="3 3" />
        <text x="20" y="27" textAnchor="middle" fontSize="18" fontWeight="700" fill={WHITE} fontFamily="Arial, sans-serif">₹</text>
      </g>
      <Cross x={136} y={24} s={0.65} fill={MID} />
    </StepFrame>
  );
}

export function SmsGraphic() {
  return (
    <StepFrame>
      <g transform="translate(26 14)">
        <rect x="0" y="0" width="64" height="40" rx="10" fill={WHITE} stroke={NAVY} strokeWidth="2.5" />
        <path d="M14 40l0 10 14-10" fill={WHITE} stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="14" y="40" width="14" height="3" fill={WHITE} />
        <path d="M12 13h40M12 24h26" stroke={MID} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g transform="translate(112 24)">
        <circle cx="14" cy="14" r="13" fill={BLUE} />
        <path d="M14 7v8l5 3" fill="none" stroke={WHITE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Cross x={140} y={54} s={0.6} fill={MID} />
    </StepFrame>
  );
}

export function RiderGraphic() {
  return (
    <StepFrame>
      <g transform="translate(26 14)">
        <rect x="0" y="0" width="52" height="44" rx="7" fill={WHITE} stroke={NAVY} strokeWidth="2.5" />
        <rect x="8" y="9" width="16" height="11" rx="2.5" fill={LIGHT} />
        <rect x="29" y="9" width="15" height="16" rx="2.5" fill={LIGHT} />
        <path d="M13 28c0 9 8 6 8 10" fill="none" stroke={BLUE} strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" />
        <circle cx="13" cy="28" r="3" fill={BLUE} />
        <path d="M40 38s4-4.5 4-7a4 4 0 1 0-8 0c0 2.5 4 7 4 7z" fill={NAVY} />
      </g>
      <g transform="translate(100 22)">
        <circle cx="18" cy="18" r="18" fill={BLUE} />
        <circle cx="18" cy="13" r="5" fill={WHITE} />
        <path d="M10 27c0-5.5 3.5-9 8-9s8 3.5 8 9" fill={WHITE} />
        <Cross x={18} y={22} s={0.5} fill={BLUE} />
      </g>
      <Cross x={140} y={22} s={0.6} fill={MID} />
    </StepFrame>
  );
}

export function CourierGraphic() {
  return (
    <StepFrame>
      <g transform="translate(22 26)">
        <rect x="0" y="0" width="42" height="26" rx="5" fill={NAVY} />
        <path d="M42 7h11l9 10v9H42V7z" fill={BLUE} />
        <circle cx="12" cy="28" r="5.5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <circle cx="50" cy="28" r="5.5" fill={NAVY} stroke={WHITE} strokeWidth="2" />
        <Cross x={21} y={13} s={0.7} fill={WHITE} />
      </g>
      <g transform="translate(96 16)">
        <rect x="0" y="0" width="44" height="36" rx="6" fill={WHITE} stroke={BLUE} strokeWidth="2.5" />
        <path d="M7 11h30M7 19h22M7 27h14" stroke={MID} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <path d="M140 30c4-3 6-8 6-13" fill="none" stroke={MID} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
      <Cross x={140} y={54} s={0.6} fill={MID} />
    </StepFrame>
  );
}
