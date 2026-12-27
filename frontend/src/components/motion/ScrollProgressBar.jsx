/*
 * ScrollProgressBar.jsx — Branded stethoscope scroll progress indicator
 * Full-width hairline track with a #1456D3 fill and a stethoscope icon
 * riding the leading tip of the progress bar. GPU-accelerated via Framer Motion.
 */
import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

const ICON_SIZE = 24;

export default function ScrollProgressBar({ inNavigationGap = false }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const iconX = useTransform(progress, (value) => {
    const tip = value * viewportWidth;
    return Math.max(0, Math.min(tip - 4, viewportWidth - ICON_SIZE));
  });

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none h-[3px] w-full overflow-visible bg-[#E2E8F0] ${
          inNavigationGap
            ? 'sticky top-[72px] z-[41] sm:top-20'
            : 'fixed inset-x-0 top-[72px] z-[41] sm:top-20'
        }`}
      >
        <motion.div
          style={{ scaleX: progress, transformOrigin: '0% 50%' }}
          className="absolute inset-y-0 left-0 w-full bg-[#1456D3]"
        />
      </div>
      <motion.div
        style={{ x: iconX }}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-[51px] z-[43] h-6 w-6 will-change-transform sm:top-[59px]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1456D3"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          {/* Earpieces */}
          <circle cx="6" cy="4" r="1.5" fill="#1456D3" stroke="none" />
          <circle cx="18" cy="4" r="1.5" fill="#1456D3" stroke="none" />
          {/* Refined rounded U-shaped headset */}
          <path d="M6 4C4 5 4 12.5 12 12.5C20 12.5 20 5 18 4" />
          {/* Continuous base line with smooth cubic Bezier bend into the stem */}
          <path d="M0 22.5H6C10 22.5 12 20 12 15.5V12.5" />
        </svg>
      </motion.div>
    </>
  );
}
