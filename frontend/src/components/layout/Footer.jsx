/*
 * Footer.jsx — Split-background Sanjeevani footer.
 * Left side: white curved panel with brand, quick links, and support.
 * Right side: Sanjeevani blue gradient with about, contact, payment, and medical team cutout.
 * Bottom: deep navy copyright bar.
 */
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/themeStore.js';
import SanjeevaniLogo from '../common/SanjeevaniLogo.jsx';
import './Footer.css';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/medicines' },
  { label: 'Rentals', to: '/equipment' },
  { label: 'Premium Membership', to: '/plus' },
  { label: 'Blog', to: '/blog' },
];

const SUPPORT_LINKS = [
  { label: 'FAQs', to: '/support' },
  { label: 'Shipping & Delivery', to: '/shipping-delivery' },
  { label: 'Returns & Refunds', to: '/returns-refunds' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'Contact Us', to: '/contact' },
];

const ABOUT_LINKS = [
  { label: 'Our Mission', to: '/' },
  { label: 'Our Impact', to: '/' },
  { label: 'Partner with Us', to: '/vendors' },
  { label: 'Careers', to: '/' },
  { label: 'Terms & Conditions', to: '/' },
];

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    path: 'M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z',
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com',
    path: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  },
  {
    name: 'X',
    href: 'https://x.com',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
];

function Footer() {
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const isHome = pathname === '/';

  return (
    <footer
      className={`sjv-footer${isHome ? '' : ' sjv-footer--contained'}`}
      role="contentinfo"
    >
      {/* Curved white left half */}
      <div className="sjv-white-curve" aria-hidden="true" />

      <div className="sjv-container">
        {/* Column 1: Brand & Socials */}
        <div className="sjv-col-left">
          <Link to="/" className="sjv-brand-row" aria-label="Sanjeevani Home">
            <SanjeevaniLogo className="sjv-brand-logo" />
          </Link>
          <p className="sjv-tagline">
            Healthcare Made Easier, Every Day.<br />
            Your health, our priority.
          </p>
          <div className="sjv-socials">
            {SOCIAL_LINKS.map((social) => (
              <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name}>
                <svg width={social.name === 'X' ? 15 : 16} height={social.name === 'X' ? 15 : 16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>

          {/* Light / Dark mode toggle */}
          <button
            type="button"
            className="sjv-theme-toggle"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
          >
            <span className={`sjv-theme-opt${isDark ? '' : ' is-active'}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            </span>
            <span className={`sjv-theme-opt${isDark ? ' is-active' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </span>
          </button>
        </div>

        {/* Column 2: Quick Links */}
        <div className="sjv-col-left">
          <h3 className="sjv-heading-dark">Quick Links</h3>
          <ul className="sjv-links-dark">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Column 3: Support */}
        <div className="sjv-col-left">
          <h3 className="sjv-heading-dark">Support</h3>
          <ul className="sjv-links-dark">
            {SUPPORT_LINKS.map((link) => (
              <li key={link.label}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Column 4: About Us */}
        <div className="sjv-col-right">
          <h3 className="sjv-heading-light">About Us</h3>
          <ul className="sjv-links-light">
            {ABOUT_LINKS.map((link) => (
              <li key={link.label}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Column 5: Need Help? */}
        <div className="sjv-col-right">
          <h3 className="sjv-heading-light">Need Help?</h3>
          <div className="sjv-contact-list">
            <a className="sjv-contact-item" href="tel:+97715970432">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>+977-1-5970432</span>
            </a>
            <a className="sjv-contact-item" href="mailto:support@sanjeevani.com">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 6L2 7" />
              </svg>
              <span>support@sanjeevani.com</span>
            </a>
            <span className="sjv-contact-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Kathmandu, Nepal</span>
            </span>
          </div>
        </div>

        {/* Column 6: Secure Payment + Medical Team Image */}
        <div className="sjv-col-right sjv-col-doctor">
          <div className="sjv-payment-box">
            <h3 className="sjv-heading-light">Secure Payment via Khalti</h3>
            <div className="sjv-khalti-badge">
              <span className="sjv-khalti-icon" aria-hidden="true">K</span>
              <span className="sjv-khalti-text">Khalti</span>
            </div>
          </div>
          <img
            src="/images/footer-team.png"
            alt="Group of four Sanjeevani doctors in white coats with stethoscopes"
            className="sjv-doctor-img"
            width="460"
            height="323"
            loading="lazy"
          />
        </div>
      </div>

      {/* Bottom navy copyright bar */}
      <div className="sjv-bottom-bar">
        &copy; 2026 Sanjeevani. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
