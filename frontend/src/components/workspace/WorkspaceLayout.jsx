import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { useTheme } from '../../context/themeStore.js';
import SanjeevaniLogo, { CrossedBandagesMark } from '../common/SanjeevaniLogo.jsx';

const NAVIGATION = {
  vendor: [
    { label: 'Overview', items: [{ label: 'Dashboard', path: '/vendor/dashboard', icon: 'dashboard' }] },
    {
      label: 'Commerce',
      items: [
        { label: 'Products', path: '/vendor/products', icon: 'products' },
        { label: 'Orders', path: '/vendor/orders', icon: 'orders' },
        { label: 'Delivery schedule requests', path: '/vendor/delivery-requests', icon: 'orders' },
        { label: 'Returns & Refunds', path: '/vendor/returns', icon: 'payments' },
        { label: 'Earnings & Payouts', path: '/vendor/earnings', icon: 'payments' },
        { label: 'Prescription review', path: '/vendor/prescriptions', icon: 'verification' },
        { label: 'Rentals', path: '/vendor/rentals', icon: 'rentals' },
        { label: 'Inventory', path: '/vendor/inventory', icon: 'inventory' },
      ],
    },
    {
      label: 'Growth',
      items: [
        { label: 'Advertising & Promotions', path: '/vendor/promotions', icon: 'promotions' },
        { label: 'Reviews', path: '/vendor/reviews', icon: 'reviews' },
        { label: 'Messages', path: '/vendor/messages', icon: 'messages' },
        { label: 'Product Q&A', path: '/vendor/product-questions', icon: 'messages' },
        { label: 'Analytics', path: '/vendor/analytics', icon: 'analytics' },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Profile & Store', path: '/vendor/profile', icon: 'profile' },
        { label: 'Settings', path: '/vendor/settings/notifications', icon: 'settings' },
      ],
    },
  ],
  admin: [
    { label: 'Overview', items: [{ label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard' }] },
    {
      label: 'Users & Partners',
      items: [
        { label: 'Customers', path: '/admin/customers', icon: 'customers' },
        { label: 'Vendors', path: '/admin/vendors', icon: 'vendors' },
        { label: 'Verification', path: '/admin/vendor-verification', icon: 'verification' },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: 'Products', path: '/admin/products', icon: 'products' },
        { label: 'Orders', path: '/admin/orders', icon: 'orders' },
        { label: 'Rentals', path: '/admin/rentals', icon: 'rentals' },
        { label: 'Payments', path: '/admin/payments', icon: 'payments' },
        { label: 'Returns & Refunds', path: '/admin/returns', icon: 'payments' },
        { label: 'Vendor Payouts', path: '/admin/payouts', icon: 'payments' },
      ],
    },
    {
      label: 'Growth & Trust',
      items: [
        { label: 'Advertisement Management', path: '/admin/advertisements', icon: 'promotions' },
        { label: 'Reports', path: '/admin/reports', icon: 'reports' },
        { label: 'Customer Support', path: '/admin/support', icon: 'messages' },
        { label: 'Analytics', path: '/admin/analytics', icon: 'analytics' },
      ],
    },
    {
      label: 'System',
      items: [
        { label: 'Profile & Access', path: '/admin/profile', icon: 'profile' },
        { label: 'Settings', path: '/admin/settings/notifications', icon: 'settings' },
      ],
    },
  ],
};

const ROLE_META = {
  vendor: {
    title: 'Vendor Workspace',
    subtitle: 'Pharmacy & store operations',
    login: '/vendor/login',
  },
  admin: {
    title: 'Platform Control',
    subtitle: 'Sanjeevani administration',
    login: '/admin/login',
  },
};

function NavIcon({ name, className = 'h-[18px] w-[18px]' }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'messages':
      return (
        <svg {...props}>
          <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6a7.5 7.5 0 1 1 17-3.5Z" />
          <path d="M8 11h8M8 14.5h5" />
        </svg>
      );
    case 'dashboard':
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'analytics':
      return (
        <svg {...props}>
          <path d="M4 19.5h16" />
          <path d="M7 16v-4" />
          <path d="M12 16V8" />
          <path d="M17 16v-6" />
        </svg>
      );
    case 'vendors':
      return (
        <svg {...props}>
          <path d="M4 10h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-9Z" />
          <path d="M3 10l1.6-5h14.8L21 10" />
          <path d="M9.5 20.5v-5.5h5v5.5" />
        </svg>
      );
    case 'customers':
      return (
        <svg {...props}>
          <circle cx="9.5" cy="8" r="3.2" />
          <path d="M3.5 19c.7-3 3.1-4.8 6-4.8s5.3 1.8 6 4.8" />
          <circle cx="17" cy="9" r="2.3" />
          <path d="M17.5 14.5c1.8.4 3 1.8 3.5 4" />
        </svg>
      );
    case 'verification':
      return (
        <svg {...props}>
          <path d="M12 3.5 5 6.5v5.3c0 4.4 2.9 7.8 7 9.2 4.1-1.4 7-4.8 7-9.2V6.5l-7-3Z" />
          <path d="m9.2 12.2 2 2 3.8-4" />
        </svg>
      );
    case 'orders':
      return (
        <svg {...props}>
          <circle cx="9" cy="19.5" r="1.4" />
          <circle cx="17.5" cy="19.5" r="1.4" />
          <path d="M3 4.5h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.5-6.3H6.4" />
        </svg>
      );
    case 'products':
      return (
        <svg {...props}>
          <path d="M12 3.5 4.5 7.7v8.6L12 20.5l7.5-4.2V7.7L12 3.5Z" />
          <path d="m4.5 7.7 7.5 4.3 7.5-4.3" />
          <path d="M12 12v8.5" />
        </svg>
      );
    case 'rentals':
      return (
        <svg {...props}>
          <path d="M4.5 8.5h13.5l-2.6-3" />
          <path d="M19.5 15.5H6l2.6 3" />
          <path d="M4.5 8.5v2.5" />
          <path d="M19.5 15.5V13" />
        </svg>
      );
    case 'inventory':
      return (
        <svg {...props}>
          <rect x="4" y="4.5" width="16" height="5" rx="1.2" />
          <rect x="4" y="12.5" width="16" height="7" rx="1.2" />
          <path d="M9.5 16h5" />
        </svg>
      );
    case 'promotions':
      return (
        <svg {...props}>
          <path d="M14.5 4.5c2.8 0 5 2.2 5 5 0 3.7-4.5 7.5-8.5 9l-5.5-5.5c1.5-4 5.3-8.5 9-8.5Z" />
          <circle cx="13.8" cy="10.2" r="1.3" />
          <path d="M6 15.5 4 20l4.5-2" />
        </svg>
      );
    case 'reviews':
      return (
        <svg {...props}>
          <path d="M4.5 6.5A2 2 0 0 1 6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3v-3H6.5a2 2 0 0 1-2-2v-8Z" />
        </svg>
      );
    case 'payments':
      return (
        <svg {...props}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="M3.5 10h17" />
          <path d="M7.5 14.5h3.5" />
        </svg>
      );
    case 'reports':
      return (
        <svg {...props}>
          <path d="M5.5 4.5v15" />
          <path d="M5.5 5.5h11l-2 3.8 2 3.7h-11" />
        </svg>
      );
    case 'profile':
      return (
        <svg {...props}>
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 19.5c1.1-3.3 3.7-5 7-5s5.9 1.7 7 5" />
        </svg>
      );
    case 'settings':
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z" />
        </svg>
      );
  }
}

function CurrencyFlag({ currency }) {
  if (currency === 'NPR') {
    return (
      <svg viewBox="0 0 24 30" className="h-[18px] w-[15px] shrink-0 drop-shadow-sm" role="img" aria-label="Nepal flag">
        <polygon points="0,0 21,13 8,13 23,29 0,29" fill="#003893" />
        <polygon points="2,2.5 18,12 6.5,12 19.5,27 2,27" fill="#DC143C" />
        <path d="M4.5 7.2a2.5 2.5 0 0 0 4 0 2 2 0 0 1-3.5 0z" fill="#FFFFFF" />
        <circle cx="6.5" cy="8" r=".7" fill="#FFFFFF" />
        <circle cx="7.5" cy="19.5" r="2.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (currency === 'USD') {
    return (
      <svg viewBox="0 0 20 14" className="h-3.5 w-5 shrink-0 rounded-[2px] border border-slate-200" role="img" aria-label="United States flag">
        <rect width="20" height="14" fill="#fff" />
        <path d="M0 0h20v1.08H0zm0 2.16h20v1.08H0zm0 2.16h20V6.4H0zm0 2.16h20v1.08H0zm0 2.16h20v1.08H0zm0 2.16h20v1.04H0z" fill="#B22234" />
        <path d="M0 0h8.7v7.55H0z" fill="#3C3B6E" />
        <g fill="#fff"><circle cx="1.5" cy="1.3" r=".35"/><circle cx="3.2" cy="1.3" r=".35"/><circle cx="4.9" cy="1.3" r=".35"/><circle cx="6.6" cy="1.3" r=".35"/><circle cx="2.35" cy="2.7" r=".35"/><circle cx="4.05" cy="2.7" r=".35"/><circle cx="5.75" cy="2.7" r=".35"/><circle cx="1.5" cy="4.1" r=".35"/><circle cx="3.2" cy="4.1" r=".35"/><circle cx="4.9" cy="4.1" r=".35"/><circle cx="6.6" cy="4.1" r=".35"/><circle cx="2.35" cy="5.5" r=".35"/><circle cx="4.05" cy="5.5" r=".35"/><circle cx="5.75" cy="5.5" r=".35"/></g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 14" className="h-3.5 w-5 shrink-0 rounded-[2px] border border-slate-200" role="img" aria-label="European Union flag">
      <rect width="20" height="14" fill="#003399" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((index) => {
        const angle = (index * Math.PI) / 6;
        return <circle key={index} cx={10 + Math.sin(angle) * 3.2} cy={7 - Math.cos(angle) * 3.2} r=".55" fill="#FFCC00" />;
      })}
    </svg>
  );
}

function WorkspaceLayout({ workspace }) {
  const { user, logout } = useAuth();
  const { currency, setCurrency, supportedCurrencies } = useCurrency();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const meta = ROLE_META[workspace];
  const correctRole = user?.role === workspace;

  if (!correctRole) return <Navigate to={meta.login} replace state={{ from: location.pathname }} />;

  const initials = (user?.name || (workspace === 'admin' ? 'Admin' : 'Vendor'))
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const profilePath = workspace === 'vendor' ? '/vendor/profile' : '/admin/profile';
  const notifyPath = workspace === 'vendor' ? '/vendor/settings/notifications' : '/admin/settings/notifications';
  const dashboardPath = workspace === 'vendor' ? '/vendor/dashboard' : '/admin/dashboard';

  const handleLogout = () => {
    logout();
    navigate(meta.login, { replace: true });
  };

  return (
    <div className="workspace-app min-h-screen bg-[#F5F7FB] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200/90 bg-white text-slate-700 transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 ${
          collapsed ? 'w-[78px]' : 'w-[268px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div
          className={`relative flex h-[76px] items-center border-b border-slate-100 px-4 dark:border-slate-800 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {collapsed ? (
            <Link
              to={dashboardPath}
              aria-label="Workspace dashboard"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50/70 transition hover:bg-blue-100/80 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <svg viewBox="0 0 115 115" className="h-9 w-9 text-[#1A56DB]" fill="none" aria-hidden="true">
                <CrossedBandagesMark maskId={`workspace-${workspace}-mark`} width={115} />
              </svg>
            </Link>
          ) : (
            <Link to={dashboardPath} aria-label="Workspace dashboard" className="block w-[176px]">
              <SanjeevaniLogo className="h-10 w-full" />
            </Link>
          )}

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:flex"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12.5 5 7.5 10l5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="hidden absolute -right-3 top-6 h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-[#1A56DB] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 lg:flex"
            >
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="m7.5 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="mx-4 mt-4 rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50/90 to-slate-50 px-3.5 py-3 dark:border-slate-800 dark:from-slate-800/80 dark:to-slate-800/40">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1A56DB] dark:text-blue-400">
              {meta.title}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
          </div>
        )}

        <nav aria-label={`${workspace} navigation`} className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
          {NAVIGATION[workspace].map((group) => (
            <div key={group.label} className="mb-5">
              {!collapsed && (
                <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const active =
                  location.pathname === item.path ||
                  (item.path.endsWith('/profile') && location.pathname.startsWith(`${item.path}/`)) ||
                  (item.path.includes('/settings/') && location.pathname.startsWith(item.path.replace(/\/[^/]+$/, '')));
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`group mb-1 flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-all ${
                      active
                        ? 'bg-blue-50 text-[#1A56DB] shadow-[inset_0_0_0_1px_rgba(26,86,219,0.12)] dark:bg-blue-500/15 dark:text-blue-300 dark:shadow-none'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    } ${collapsed ? 'justify-center px-0' : ''}`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center ${
                        active ? 'text-[#1A56DB] dark:text-blue-300' : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200'
                      }`}
                    >
                      <NavIcon name={item.icon} />
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={`border-t border-slate-100 p-3 dark:border-slate-800 ${collapsed ? 'flex justify-center' : 'flex items-center justify-start'}`}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#1A56DB] dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-700"
          >
            {isDark ? (
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
              </svg>
            )}
          </button>
        </div>
      </aside>

      <div className={`min-h-screen transition-[margin] duration-200 ${collapsed ? 'lg:ml-[78px]' : 'lg:ml-[268px]'}`}>
        <header className="sticky top-0 z-20 flex h-[76px] items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 xl:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div className="hidden min-w-0 sm:block">
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              Sanjeevani / {workspace === 'vendor' ? 'Vendor' : 'Admin'}
            </p>
            <h1 className="truncate font-[var(--font-heading)] text-base font-bold text-slate-900 dark:text-white">
              {getPageLabel(workspace, location.pathname)}
            </h1>
          </div>

          <label className="relative ml-auto hidden max-w-[360px] flex-1 md:block">
            <span className="sr-only">Search this workspace</span>
            <svg viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
              <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={`Search ${workspace === 'vendor' ? 'products, orders...' : 'users, vendors...'}`}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-3.5 text-[13px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-blue-500"
            />
          </label>

          {/* Currency Switcher */}
          <div className="relative ml-auto md:ml-0">
            <button
              type="button"
              onClick={() => {
                setCurrencyOpen((open) => !open);
                setNotificationsOpen(false);
                setProfileOpen(false);
              }}
              aria-label="Select currency"
              aria-expanded={currencyOpen}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600"
            >
              <CurrencyFlag currency={currency} />
              <span>{currency}</span>
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-slate-400" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
              </svg>
            </button>
            {currencyOpen && (
              <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Currency</p>
                {supportedCurrencies.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setCurrency(item.code);
                      setCurrencyOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      currency === item.code
                        ? 'bg-blue-50 text-[#1A56DB] dark:bg-blue-500/20 dark:text-blue-300'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2"><CurrencyFlag currency={item.code} />{item.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setCurrencyOpen(false);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h2>
                  <Link to={notifyPath} onClick={() => setNotificationsOpen(false)} className="text-xs font-semibold text-[#1A56DB] dark:text-blue-400">
                    Settings
                  </Link>
                </div>
                <div className="space-y-3 text-xs">
                  <p className="border-l-2 border-blue-500 pl-3 text-slate-600 dark:text-slate-300">
                    {workspace === 'vendor' ? 'New order needs fulfilment review.' : 'Three vendor applications need review.'}
                    <span className="mt-1 block text-[11px] text-slate-400">8 minutes ago</span>
                  </p>
                  <p className="border-l-2 border-slate-200 pl-3 text-slate-600 dark:border-slate-600 dark:text-slate-300">
                    {workspace === 'vendor' ? 'Inventory snapshot updated.' : 'Platform activity report is ready.'}
                    <span className="mt-1 block text-[11px] text-slate-400">Yesterday</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open);
                setNotificationsOpen(false);
                setCurrencyOpen(false);
              }}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#174DB7] dark:bg-blue-500/20 dark:text-blue-300">
                {initials}
              </span>
              <span className="hidden max-w-[125px] truncate text-left text-xs font-semibold text-slate-700 dark:text-slate-200 sm:block">
                {user?.name || (workspace === 'admin' ? 'Platform Admin' : 'Store Manager')}
              </span>
              <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-400" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
              </svg>
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                <Link
                  to={profilePath}
                  onClick={() => setProfileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <span aria-hidden="true" className="mr-2">👤</span>Profile & settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <span aria-hidden="true" className="mr-2">🚪</span>Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 xl:py-8">
          <Outlet context={{ searchTerm, workspace }} />
        </main>
      </div>
    </div>
  );
}

function getPageLabel(workspace, pathname) {
  const found = NAVIGATION[workspace].flatMap((group) => group.items).find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));
  if (pathname.includes('/profile/store')) return 'Store Profile';
  if (pathname.includes('/profile/verification')) return 'Business Verification';
  if (pathname.includes('/profile/access')) return 'Admin Role & Access';
  if (pathname.includes('/settings/')) return pathname.split('/').at(-1).replace(/^./, (letter) => letter.toUpperCase());
  return found?.label || 'Workspace';
}

export default WorkspaceLayout;
