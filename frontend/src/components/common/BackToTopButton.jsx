/*
 * BackToTopButton.jsx — Floating action button stack (bottom-right)
 * Order (top to bottom): Support → Back to Top → FastBots AI launcher
 * Keeps Support & Back-to-Top untouched (h-11 w-11) and scales only the closed FastBots launcher.
 */
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const FASTBOTS_SELECTOR = 'iframe[src*="fastbots"], [id*="fastbots"], [class*="fastbots"]';
const IGNORED_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'META']);
const FASTBOTS_BASE_ICON_SIZE = 58;
const FASTBOTS_CLOSED_MAX_DIM = 120;
const FASTBOTS_BOTTOM = 20;
const FLOATING_EDGE_OFFSET = 24; // right-6
const FLOATING_BUTTON_GAP = 12;

export default function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const supportBtnRef = useRef(null);

  useEffect(() => {
    const managedStyles = new Map();
    const observedElements = new WeakSet();
    const styleProperties = ['position', 'right', 'bottom', 'transform', 'transform-origin', 'z-index'];
    let mutationObserver;

    const getSupportSize = () => {
      const rect = supportBtnRef.current?.getBoundingClientRect();
      return rect && rect.width > 0 ? Math.round(rect.width) : 44;
    };

    const setImportantStyle = (el, property, value) => {
      if (el.style.getPropertyValue(property) !== value || el.style.getPropertyPriority(property) !== 'important') {
        el.style.setProperty(property, value, 'important');
      }
    };

    const isManagedFastBotsTarget = (el) => {
      if (!(el instanceof Element)) return false;
      if (IGNORED_TAGS.has(el.tagName)) return false;
      if (el.matches('button#chat-widget-push-to-talk')) return false;
      return el.matches(FASTBOTS_SELECTOR);
    };

    const hasManagedAncestor = (el) => {
      let current = el.parentElement;
      while (current && current !== document.body) {
        if (managedStyles.has(current)) return true;
        current = current.parentElement;
      }
      return false;
    };

    const alignElement = (el) => {
      if (!el.isConnected || !isManagedFastBotsTarget(el)) return;
      if (hasManagedAncestor(el)) return;

      const rect = el.getBoundingClientRect();
      const width = el.offsetWidth || Math.round(rect.width);
      const height = el.offsetHeight || Math.round(rect.height);
      if (!width || !height) return;

      if (!managedStyles.has(el)) {
        managedStyles.set(el, Object.fromEntries(styleProperties.map((property) => [
          property,
          [el.style.getPropertyValue(property), el.style.getPropertyPriority(property)],
        ])));
      }

      const supportSize = getSupportSize();
      const isClosed = width <= FASTBOTS_CLOSED_MAX_DIM && height <= FASTBOTS_CLOSED_MAX_DIM;

      setImportantStyle(el, 'position', 'fixed');
      setImportantStyle(el, 'z-index', '60');

      if (isClosed) {
        const scaleRatio = Number((supportSize / FASTBOTS_BASE_ICON_SIZE).toFixed(4));
        const centeredRight = FLOATING_EDGE_OFFSET + (supportSize - width) / 2;
        const centeredBottom = FLOATING_EDGE_OFFSET + (supportSize - height) / 2;

        if (el.getAttribute('data-sanjeevani-fb-state') !== 'closed') {
          el.setAttribute('data-sanjeevani-fb-state', 'closed');
        }
        setImportantStyle(el, 'right', `${centeredRight}px`);
        setImportantStyle(el, 'bottom', `${centeredBottom}px`);
        setImportantStyle(el, 'transform-origin', 'center');
        setImportantStyle(el, 'transform', `scale(${scaleRatio})`);
      } else {
        if (el.getAttribute('data-sanjeevani-fb-state') !== 'open') {
          el.setAttribute('data-sanjeevani-fb-state', 'open');
        }
        setImportantStyle(el, 'right', `${FLOATING_EDGE_OFFSET}px`);
        setImportantStyle(el, 'bottom', `${FLOATING_EDGE_OFFSET}px`);
        setImportantStyle(el, 'transform-origin', 'bottom right');
        setImportantStyle(el, 'transform', 'scale(1)');
      }
    };

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver((entries) => entries.forEach(({ target }) => alignElement(target)));

    const registerElement = (el) => {
      if (!isManagedFastBotsTarget(el)) return;
      alignElement(el);
      if (!observedElements.has(el)) {
        observedElements.add(el);
        resizeObserver?.observe(el);
        mutationObserver?.observe(el, {
          attributes: true,
          attributeFilter: ['style', 'class', 'id', 'width', 'height'],
        });
      }
    };

    const processNode = (node) => {
      if (!(node instanceof Element)) return;
      if (isManagedFastBotsTarget(node)) registerElement(node);
      node.querySelectorAll(FASTBOTS_SELECTOR).forEach(registerElement);
    };

    mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'attributes') {
          if (isManagedFastBotsTarget(record.target)) registerElement(record.target);
          return;
        }
        record.addedNodes.forEach(processNode);
      });
    });
    mutationObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['src', 'id', 'class'],
      childList: true,
      subtree: true,
    });
    document.querySelectorAll(FASTBOTS_SELECTOR).forEach(registerElement);

    const onWindowResize = () => {
      managedStyles.forEach((_, el) => alignElement(el));
    };
    window.addEventListener('resize', onWindowResize);

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onWindowResize);
      managedStyles.forEach((previousStyles, el) => {
        el.removeAttribute('data-sanjeevani-fb-state');
        Object.entries(previousStyles).forEach(([property, [value, priority]]) => {
          if (value) el.style.setProperty(property, value, priority);
          else el.style.removeProperty(property);
        });
      });
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const backToTopBottom = FASTBOTS_BOTTOM + 44 + FLOATING_BUTTON_GAP; // 76px
  const supportBottom = backToTopBottom + 44 + FLOATING_BUTTON_GAP; // 132px

  return (
    <>
      <Link
        ref={supportBtnRef}
        to="/support"
        aria-label="Sanjeevani Support"
        title="Sanjeevani Support"
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        style={{ bottom: `${supportBottom}px`, right: `${FLOATING_EDGE_OFFSET}px` }}
        className={`fixed z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gray-200/80 bg-white/90 shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-xl active:scale-95 ${
          visible
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRE_H7W0ItujY5edPdNe7BIYY7laRPcF7hbml8Na7FnHUJ-m5oxMAKYdHZQ&s=10"
          alt=""
          className="h-7 w-7 object-contain"
        />
      </Link>
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        title="Back to top"
        style={{ bottom: `${backToTopBottom}px`, right: `${FLOATING_EDGE_OFFSET}px` }}
        className={`fixed z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gray-200/80 bg-white/75 text-gray-700 shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white hover:shadow-xl active:scale-95 cursor-pointer ${
          visible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </>
  );
}
