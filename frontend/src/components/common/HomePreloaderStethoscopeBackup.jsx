/*
 * HomePreloaderStethoscopeBackup.jsx — Option 1 Backup Preloader (Stethoscope PNG bottom-to-top reveal)
 * Kept temporarily as backup per team decision.
 * CLEANUP REMINDER: Delete this file and frontend/src/assets/images/preloader_stethoscope.png during final cleanup.
 */
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import stethoscopeImg from '../../assets/images/preloader_stethoscope.png';

export default function HomePreloaderStethoscopeBackup() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = stethoscopeImg;
  }, []);

  useEffect(() => {
    let fadeTimer;
    let hideTimer;

    const triggerPreloader = () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
      setFadingOut(false);
      setVisible(true);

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
        @keyframes steth-fill-up {
          0% { clip-path: inset(100% 0 0 0); opacity: 0.7; }
          100% { clip-path: inset(0% 0 0 0); opacity: 1; }
        }
      `}</style>
      <div className="relative flex items-center justify-center select-none drop-shadow-[0_10px_24px_rgba(26,86,219,0.18)]">
        <img
          src={stethoscopeImg}
          alt=""
          aria-hidden="true"
          className="h-32 sm:h-40 w-auto opacity-15 grayscale pointer-events-none"
        />
        <img
          src={stethoscopeImg}
          alt="Sanjeevani loading"
          className="absolute inset-0 h-32 sm:h-40 w-auto pointer-events-none"
          style={{ animation: 'steth-fill-up 0.82s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
        />
      </div>
    </div>
  );
}
