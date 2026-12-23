/*
 * MotionPrimitives.jsx — Reusable Motion for React design system primitives
 * Consistent easing, reduced-motion safety (paired with <MotionConfig reducedMotion="user">),
 * and GPU-friendly transforms only so layout shifts never occur.
 */
import { motion, AnimatePresence } from 'motion/react';
import { MOTION_EASE, MOTION_VIEWPORT } from './motionConfig.js';

/** Gentle mount entrance for above-the-fold hero elements */
export function FadeIn({
  children,
  delay = 0,
  duration = 0.45,
  y = 14,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-triggered section reveal (safe on tall mobile sections via amount: 'some') */
export function RevealOnScroll({
  children,
  delay = 0,
  duration = 0.58,
  y = 28,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={MOTION_VIEWPORT}
      transition={{ duration, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Orchestrates staggered child entrances on scroll or mount */
export function StaggerContainer({
  children,
  stagger = 0.06,
  delayChildren = 0,
  immediate = false,
  className = '',
}) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={MOTION_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Child item paired with StaggerContainer */
export function StaggerItem({ children, y = 14, duration = 0.4, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: MOTION_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Subtle route transition wrapper (fast, non-blocking) */
export function PageTransition({ routeKey, children, className = '' }) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Card wrapper with subtle GPU-friendly hover lift */
export function HoverCard({ children, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Reusable accessible backdrop + dialog transition */
export function AnimatedModal({
  isOpen,
  onBackdropClick,
  backdropClassName = '',
  panelClassName = '',
  role = 'dialog',
  ariaModal = true,
  ariaLabelledBy,
  children,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role={role}
          aria-modal={ariaModal}
          aria-labelledby={ariaLabelledBy}
          onClick={onBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MOTION_EASE }}
          className={backdropClassName}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={panelClassName}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
