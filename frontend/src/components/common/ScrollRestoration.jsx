import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { readScrollPosition, saveScrollPosition } from '../../utils/scrollRestoration.js';

export default function ScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPathRef = useRef(location.pathname);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const locationKey = location.key;
    let frame = 0;
    const persistPosition = () => saveScrollPosition(locationKey, window.scrollY);
    const handleScroll = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(persistPosition);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
      persistPosition();
    };
  }, [location.key]);

  useEffect(() => {
    const pathChanged = previousPathRef.current !== location.pathname;
    previousPathRef.current = location.pathname;
    if (location.hash) {
      let targetId = location.hash.slice(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch {
        // Keep the literal fragment if it contains malformed percent encoding.
      }
      const frame = window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView());
      return () => window.cancelAnimationFrame(frame);
    }
    if (!pathChanged) return undefined;
    if (navigationType === 'POP') {
      const position = readScrollPosition(location.key);
      const frame = window.requestAnimationFrame(() => window.scrollTo({ top: position, left: 0, behavior: 'instant' }));
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [location.hash, location.key, location.pathname, navigationType]);

  return null;
}