/*
 * HomePreloader.jsx — 1-second Stethoscope Progress Preloader for Home Page
 * Shown exclusively when clicking the Sanjeevani logo on / to return/refresh home.
 * Keeps the live landing page faintly visible behind a light blur backdrop.
 */
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function HomePreloader() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    let fadeTimer;
    let hideTimer;

    const triggerPreloader = () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
      setFadingOut(false);
      setVisible(true);

      // Fade smoothly near the end of 1 second, remove at 1000ms
      fadeTimer = setTimeout(() => setFadingOut(true), 820);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setFadingOut(false);
      }, 1000);
    };

    window.addEventListener('sanjeevani:home-preload', triggerPreloader);
    return () => {
      window.removeEventListener('sanjeevani:home-preload', triggerPreloader);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible || pathname !== '/') return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white/55 backdrop-blur-[4px] transition-opacity duration-200 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading Sanjeevani Home"
    >
      <style>{`
        @keyframes steth-draw {
          0% { stroke-dashoffset: 180; opacity: 0.35; }
          65% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes steth-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes preload-progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>

      <div className="bg-white/95 backdrop-blur-md border border-blue-100 shadow-[0_18px_50px_rgba(26,86,219,0.16)] rounded-3xl px-8 py-7 flex flex-col items-center gap-4 min-w-[240px]">
        {/* Animated Stethoscope Icon */}
        <div className="relative w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[var(--color-primary)]">
          <svg
            className="w-10 h-10"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Ear tubes */}
            <path
              d="M18 10V22C18 30 23 35 30 35C37 35 42 30 42 22V10"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="180"
              style={{ animation: 'steth-draw 0.85s ease-out forwards' }}
            />
            <circle cx="18" cy="10" r="2.8" fill="currentColor" />
            <circle cx="42" cy="10" r="2.8" fill="currentColor" />
            {/* Tube to chestpiece */}
            <path
              d="M30 35V45C30 51 35 55 41 55C47 55 51 50 51 44V37"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="180"
              style={{ animation: 'steth-draw 0.9s ease-out forwards' }}
            />
            {/* Pulsing chestpiece */}
            <circle
              cx="51"
              cy="32"
              r="5.5"
              fill="#DBEAFE"
              stroke="currentColor"
              strokeWidth="3.5"
              style={{ transformOrigin: '51px 32px', animation: 'steth-pulse 0.65s ease-in-out infinite' }}
            />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-sm font-extrabold text-gray-900 font-[var(--font-heading)] tracking-tight">
            Sanjeevani Healthcare
          </p>
          <p className="text-[11px] font-medium text-gray-500 mt-0.5">
            Preparing genuine care...
          </p>
        </div>

        {/* 1-Second Progress Track */}
        <div className="w-44 h-1.5 bg-blue-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#1A56DB] to-[#4B83ED] rounded-full"
            style={{ animation: 'preload-progress 1s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
          />
        </div>
      </div>
    </div>
  );
}
