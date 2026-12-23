/*
 * AccountLayout.jsx — Shared Customer Account Shell
 * Renders the recommended left sidebar navigation (matching reference layout)
 * and mobile horizontal tabs alongside the active account sub-page.
 */
import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import LogoutConfirmationModal from './LogoutConfirmationModal.jsx';

const ACCOUNT_NAV = [
  {
    to: '/account',
    end: true,
    label: 'Personal Information',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  },
  {
    to: '/account/addresses',
    label: 'My Addresses',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </svg>
    ),
  },
  {
    to: '/account/orders',
    label: 'My Orders',
    children: [{
      to: '/account/orders/history',
      label: 'Order History',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M8 5.25h8A1.75 1.75 0 0117.75 7v11A1.75 1.75 0 0116 19.75H8A1.75 1.75 0 016.25 18V7A1.75 1.75 0 018 5.25Zm2.25 3.5h3.5m-3.5 3.5h3.5M4.25 8.5V6A1.75 1.75 0 016 4.25h8M14.75 15.75a2 2 0 104 0 2 2 0 00-4 0Zm4 1.5 1.5 1.5" />
        </svg>
      ),
    }],
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
      </svg>
    ),
  },
  {
    to: '/account/returns',
    label: 'Returns & Refunds',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4 7.5h16M6.5 4.5h11A1.5 1.5 0 0 1 19 6v14H5V6a1.5 1.5 0 0 1 1.5-1.5ZM8 12h8m-8 3.5h5" />
      </svg>
    ),
  },
  {
    to: '/account/messages',
    label: 'Messages',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6a7.5 7.5 0 1 1 17-3.5Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M8 11h8M8 14.5h5" />
      </svg>
    ),
  },
  {
    to: '/account/support',
    label: 'Sanjeevani Support',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4 13v-2a8 8 0 0 1 16 0v2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4 13h3v6H6a2 2 0 0 1-2-2v-4Zm16 0h-3v6h1a2 2 0 0 0 2-2v-4Zm-8 7h3" />
      </svg>
    ),
  },
  {
    to: '/account/prescriptions',
    label: 'Prescriptions',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M8 3.75h5.25L19.5 10v9.75A1.5 1.5 0 0118 21.25H8a2 2 0 01-2-2v-13.5a2 2 0 012-2zM13 4v6h6M9 14h6m-6 3h6" />
      </svg>
    ),
  },
  {
    to: '/account/rentals',
    label: 'My Rentals',
    children: [{
      to: '/account/rentals/history',
      label: 'Rental History',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4.75 5.25h14.5A1.75 1.75 0 0121 7v12.25H3V7a1.75 1.75 0 011.75-1.75ZM7 9h10M7 12.5h4m4.5 2a2 2 0 104 0 2 2 0 00-4 0Zm4 1.5 1.5 1.5" />
        </svg>
      ),
    }],
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.149-.504 1.149-1.125v-5.432c0-.396-.216-.764-.564-.95l-4.333-2.167a1.5 1.5 0 00-.67-.158H7.5" />
      </svg>
    ),
  },
  {
    to: '/account/wishlist',
    label: 'My Wishlist',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    ),
  },
  {
    to: '/account/rewards',
    label: 'Earn Points',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
      </svg>
    ),
  },
  {
    to: '/account/subscription',
    label: 'My Subscription',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
      </svg>
    ),
  },
  {
    to: '/account/notifications',
    label: 'Notifications',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
      </svg>
    ),
  },
  {
    to: '/account/security',
    label: 'Security Settings',
    icon: (
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
  },
];

export default function AccountLayout() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const expandedNavItem = ACCOUNT_NAV.find((item) =>
    item.children && (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
  );

  if (!isAuthenticated) {
    if (location.pathname === '/account/rewards') {
      return (
        <div className="min-h-screen bg-[var(--color-gray-50)] py-6 sm:py-8">
          <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      );
    }
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const handleLogout = () => {
    setLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="bg-[var(--color-gray-50)] min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile Horizontal Account Nav */}
        <nav
          className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-2"
          aria-label="My Account navigation"
        >
          {ACCOUNT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 border transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-xs'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 bg-white border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            <span>Logout</span>
          </button>
        </nav>
        {expandedNavItem && (
          <nav
            className="relative lg:hidden -mt-2 mb-4 ml-4 flex flex-col gap-1 pl-3"
            aria-label={`${expandedNavItem.label} pages`}
          >
            <span aria-hidden="true" className="absolute left-0 -top-1 h-5 w-3 rounded-bl-xl border-b-2 border-l-2 border-gray-200" />
            {expandedNavItem.children.map((child) => (
              <NavLink
                key={child.to}
                to={child.to}
                end
                className={({ isActive }) =>
                  `inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-blue-100 bg-white text-[var(--color-primary)] shadow-xs'
                      : 'border-transparent text-gray-600 hover:bg-white hover:text-[var(--color-primary)]'
                  }`
                }
              >
                {child.icon}
                <span>{child.label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar (Matching Image 1) */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-xs p-3 lg:sticky lg:top-24 self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <p className="px-3 pt-1 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
              My Account
            </p>
            <nav className="space-y-1" aria-label="Account sections">
              {ACCOUNT_NAV.map((item) => (
                <div key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-[var(--color-primary)] text-white shadow-xs'
                          : 'text-gray-700 hover:bg-blue-50/70 hover:text-[var(--color-primary)]'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                  {expandedNavItem?.to === item.to && (
                    <div className="relative ml-5 mt-1 space-y-1 py-1 pl-3">
                      <span aria-hidden="true" className="absolute left-0 -top-1 h-7 w-3 rounded-bl-xl border-b-2 border-l-2 border-gray-200" />
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          end
                          className={({ isActive }) =>
                            `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                              isActive
                                ? 'bg-gray-50 text-gray-800'
                                : 'text-gray-600 hover:bg-blue-50/70 hover:text-[var(--color-primary)]'
                            }`
                          }
                        >
                          {child.icon}
                          <span>{child.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="pt-2 mt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Active Account Sub-Page */}
          <div className="lg:col-span-9 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
      {logoutConfirmOpen && (
        <LogoutConfirmationModal
          onCancel={() => setLogoutConfirmOpen(false)}
          onConfirm={handleConfirmLogout}
        />
      )}
    </div>
  );
}
