/* Pharmaceutical partner wordmarks in a continuous homepage marquee. */
import { Link } from 'react-router-dom';
import './FeaturedBrands.css';

const BRAND_LOGOS = [
  { id: 'arya', name: 'Arya PharmaLab', Logo: AryaLogo },
  { id: 'quest', name: 'Quest Pharmaceuticals', Logo: QuestLogo },
  { id: 'pharma-info-nepal', name: 'Pharma Info Nepal', Logo: PharmaInfoLogo },
  { id: 'pharmalife', name: 'PharmaLife', Logo: PharmaLifeLogo },
  { id: 'accord', name: 'Accord Pharmaceuticals', Logo: AccordLogo },
  { id: 'sopan', name: 'Sopan Pharmaceuticals', Logo: SopanLogo },
];

function AryaLogo() {
  return (
    <svg viewBox="0 0 240 120" role="img" aria-hidden="true">
      <path d="M4 57 Q63 35 116 48" fill="none" stroke="#22a8a5" strokeWidth="6" />
      <text x="31" y="72" fill="#2865ad" fontFamily="Arial, sans-serif" fontSize="69" fontWeight="800" letterSpacing="-5">ARYA</text>
      <text x="31" y="101" fill="#2865ad" fontFamily="Arial, sans-serif" fontSize="15" fontWeight="600" letterSpacing="5">PHARMALAB PVT. LTD.</text>
    </svg>
  );
}

function QuestLogo() {
  return (
    <svg viewBox="0 0 240 120" role="img" aria-hidden="true">
      <text x="11" y="72" fill="#111111" fontFamily="Georgia, serif" fontSize="72" letterSpacing="-3">QUEST</text>
      <path d="M72 63 Q95 47 118 69 Q137 84 154 78" fill="none" stroke="#eb168d" strokeWidth="9" />
      <text x="26" y="103" fill="#222222" fontFamily="Georgia, serif" fontSize="20" letterSpacing="2">PHARMACEUTICALS</text>
    </svg>
  );
}

function PharmaInfoLogo() {
  return (
    <svg viewBox="0 0 240 160" role="img" aria-hidden="true">
      <path d="M120 59 C73 52 60 21 60 2 C94 15 118 28 120 59Z" fill="#6e9b18" />
      <path d="M123 59 C137 25 166 10 194 19 C173 30 157 47 123 59Z" fill="#83a927" />
      <path d="M87 53 L151 34 Q166 30 170 44 Q173 57 159 62 L101 78 Q86 82 82 69 Q78 59 87 53Z" fill="#dbe53b" stroke="#567d19" strokeWidth="3" />
      <path d="M114 45 L123 73" stroke="#527719" strokeWidth="3" />
      <text x="17" y="119" fill="#548d2b" fontFamily="Georgia, serif" fontSize="31">Pharma</text>
      <text x="135" y="119" fill="#19718b" fontFamily="Georgia, serif" fontSize="29">Info</text>
      <text x="78" y="150" fill="#548d2b" fontFamily="Georgia, serif" fontSize="29">Nepal</text>
    </svg>
  );
}

function PharmaLifeLogo() {
  return (
    <svg viewBox="0 0 240 140" role="img" aria-hidden="true">
      <path d="M103 8h34v37h38v30h-38v37h-34V75H66V45h37Z" fill="#f5a21a" />
      <path d="M103 42 Q79 29 66 16 Q74 38 88 47 Q71 58 75 84 Q89 67 104 66Z" fill="#08ae9a" />
      <circle cx="120" cy="40" r="8" fill="white" />
      <text x="9" y="113" fill="#00a88f" fontFamily="Arial, sans-serif" fontSize="37" fontWeight="700">Pharma</text>
      <text x="148" y="113" fill="#f2a11b" fontFamily="Arial, sans-serif" fontSize="37" fontWeight="700">Life</text>
      <text x="53" y="136" fill="#555555" fontFamily="Arial, sans-serif" fontSize="15" letterSpacing="1">Supporting Health</text>
    </svg>
  );
}

function AccordLogo() {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-hidden="true">
      <path d="M38 81 83 7l45 74H96l-13-24-14 24Z" fill="#233c8e" />
      <path d="M23 92 Q52 38 95 39 Q68 47 55 92Z" fill="#e67c51" />
      <text x="33" y="117" fill="#243b83" fontFamily="Arial, sans-serif" fontSize="26" fontWeight="800" letterSpacing="1">ACCORD</text>
      <text x="45" y="134" fill="#243b83" fontFamily="Georgia, serif" fontSize="13" fontWeight="700">PHARMACEUTICALS LTD.</text>
      <text x="60" y="148" fill="#aa4d3e" fontFamily="Georgia, serif" fontSize="10" fontStyle="italic">“Enriching Life”</text>
    </svg>
  );
}

function SopanLogo() {
  return (
    <svg viewBox="0 0 240 140" role="img" aria-hidden="true">
      <circle cx="48" cy="72" r="31" fill="none" stroke="#ef8a37" strokeWidth="3" />
      <path d="M41 49 59 67 Q68 77 57 87 L42 99 32 89 47 78 Q52 74 47 69 L34 57Z" fill="#254b9a" />
      <path d="M41 49 56 64" stroke="#ee8333" strokeWidth="5" />
      <text x="87" y="38" fill="#293b82" fontFamily="Georgia, serif" fontSize="14" fontStyle="italic">The Healing Partner</text>
      <text x="85" y="79" fill="#111111" fontFamily="Arial, sans-serif" fontSize="43" fontWeight="700" letterSpacing="1">SOPAN</text>
      <text x="88" y="102" fill="#444444" fontFamily="Arial, sans-serif" fontSize="16">Pharmaceuticals Ltd.</text>
    </svg>
  );
}

function LogoGroup({ duplicate = false }) {
  return (
    <div className={`featured-brands__group${duplicate ? ' featured-brands__group--duplicate' : ''}`} aria-hidden={duplicate || undefined}>
      {BRAND_LOGOS.map(({ id, name, Logo }) => (
        <Link
          key={id}
          to="/medicines"
          className="featured-brands__logo"
          aria-label={`Browse medicines from ${name}`}
          tabIndex={duplicate ? -1 : undefined}
        >
          <Logo />
        </Link>
      ))}
    </div>
  );
}

export default function FeaturedBrands() {
  return (
    <section className="featured-brands" aria-label="Featured pharmaceutical partners">
      <div className="featured-brands__viewport">
        <div className="featured-brands__track">
          <LogoGroup />
          <LogoGroup duplicate />
          <LogoGroup duplicate />
          <LogoGroup duplicate />
        </div>
      </div>
    </section>
  );
}
