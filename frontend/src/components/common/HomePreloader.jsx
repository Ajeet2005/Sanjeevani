/*
 * HomePreloader.jsx — 1.5-second Crossed-Bandage Border Preloader for Home Page
 * Shown exclusively when clicking the Sanjeevani logo on / to return/refresh home.
 * Starts with plain white bandage borders, smoothly traces #1A56DB blue borders
 * evenly over 1.05s (total 1.5s cycle), and fades in pads & perforation dots (no box, no text).
 */
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CrossedBandagesMark } from './SanjeevaniLogo.jsx';

export default function HomePreloader() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => {
    let fadeTimer;
    let hideTimer;

    const triggerPreloader = () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
      setFadingOut(false);
      setRunKey((prev) => prev + 1);
      setVisible(true);

      // Fade smoothly near the end of 1.5 seconds, remove at 1500ms
      fadeTimer = setTimeout(() => setFadingOut(true), 1300);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setFadingOut(false);
      }, 1500);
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
        @keyframes bandage-trace {
          0% {
            stroke-dashoffset: 101;
            opacity: 0;
          }
          4% {
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
        @keyframes bandage-fill-in {
          0%, 48% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
        .bandage-border-draw {
          stroke-dasharray: 101;
          stroke-dashoffset: 101;
          opacity: 0;
          animation: bandage-trace 1.05s ease-in-out 0.14s forwards;
        }
        .bandage-details-fade {
          opacity: 0;
          animation: bandage-fill-in 1.2s ease-out forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .bandage-border-draw,
          .bandage-details-fade {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* Floating Crossed Bandages Emblem Only (plain white border -> smooth blue border trace) */}
      <svg
        key={runKey}
        viewBox="0 0 124 115"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-28 h-28 sm:w-32 sm:h-32 text-[var(--color-primary)] drop-shadow-[0_4px_14px_rgba(15,23,42,0.18)] select-none pointer-events-none"
        aria-hidden="true"
      >
        <CrossedBandagesMark animated={true} maskId="sanjeevani-preloader-bandage-mask" width={124} />
      </svg>
    </div>
  );
}
