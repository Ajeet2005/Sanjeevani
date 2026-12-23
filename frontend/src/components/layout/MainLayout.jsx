/*
 * MainLayout.jsx — Page layout wrapper
 * Renders top strip, navbar, category bar, page content, and footer.
 * Includes:
 * - HomePreloader: 1s stethoscope preloader on clicking Sanjeevani logo on /
 * - PageSkeletonLoader: brief shimmer skeleton when navigating to other pages
 */
import { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import CategoryBar from './CategoryBar.jsx';
import JournalNavbar from './JournalNavbar.jsx';
import Footer from './Footer.jsx';
import HomePreloader from '../common/HomePreloader.jsx';
import PageSkeletonLoader from '../ui/PageSkeletonLoader.jsx';
import BackToTopButton from '../common/BackToTopButton.jsx';
import ScrollProgressBar from '../motion/ScrollProgressBar.jsx';
import { PageTransition } from '../motion/MotionPrimitives.jsx';

function MainLayout() {
  const location = useLocation();
  const isJournalRoute = location.pathname.startsWith('/blog');
  const isAccountRoute = location.pathname === '/account' || location.pathname.startsWith('/account/');
  const prevPathRef = useRef(location.pathname);
  const [routeLoading, setRouteLoading] = useState(false);

  // Brief shimmer skeleton loader when navigating to non-home pages
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (location.pathname === '/') {
      setRouteLoading(false);
      return;
    }

    setRouteLoading(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    const timer = setTimeout(() => setRouteLoading(false), 380);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* 1s Stethoscope Preloader when logo clicked on Home */}
      <HomePreloader />

      {/* Skip to main content — accessibility */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {isJournalRoute ? (
        <>
          <ScrollProgressBar />
          <JournalNavbar />
        </>
      ) : (
        <>
          <Navbar />
          <ScrollProgressBar inNavigationGap />
          <CategoryBar />
        </>
      )}

      {/* Main page content or skeleton loader for inner pages */}
      <main id="main-content" className="flex-1">
        {routeLoading && location.pathname !== '/' ? (
          <PageSkeletonLoader />
        ) : (
          <PageTransition routeKey={location.pathname}>
            <Outlet />
          </PageTransition>
        )}
      </main>

      {!isAccountRoute && <Footer />}
      <BackToTopButton />
    </div>
  );
}

export default MainLayout;
