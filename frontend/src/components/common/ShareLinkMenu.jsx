import { useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../../utils/clipboard.js';

export default function ShareLinkMenu({ url, title, label = 'Share', className = '', iconOnly = false }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const menuRef = useRef(null);
  const absoluteUrl = typeof window === 'undefined' ? url : new URL(url, window.location.origin).href;

  useEffect(() => {
    if (!open) return undefined;

    const dismissOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const dismissOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', dismissOnOutsideClick);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOnOutsideClick);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  const copyLink = async () => {
    const copied = await copyToClipboard(absoluteUrl);
    setMessage(copied ? 'Link copied to clipboard.' : 'Could not copy the link. Select and copy the address manually.');
  };

  const shareFromDevice = async () => {
    if (!navigator.share) {
      setMessage('More sharing options are not available in this browser. You can copy the link instead.');
      return;
    }
    try {
      await navigator.share({ title, url: absoluteUrl });
      setMessage('Share sheet opened.');
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('Sharing is unavailable. Try copying the link instead.');
    }
  };

  return (
    <div ref={menuRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => { setOpen((current) => !current); setMessage(''); }}
        aria-label={iconOnly ? `Share ${title || 'this item'}` : label}
        title={iconOnly ? `Share ${title || 'this item'}` : label}
        aria-expanded={open}
        className={`inline-flex items-center justify-center border border-blue-100 bg-white/95 text-[#1A56DB] shadow-xs transition hover:bg-blue-50 ${iconOnly ? 'h-full w-full rounded-full p-0' : 'min-h-9 rounded-lg px-3 py-2 text-[11px] font-bold'}`}
      >
        {iconOnly ? (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14 4 21 11l-7 7v-4c-6 0-9 2.5-11 7 0-7 3-12 11-13V4Z" />
          </svg>
        ) : label}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-3 shadow-xl" role="group" aria-label="Share link">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Share using</p>
          <button type="button" onClick={copyLink} className="w-full rounded-lg bg-[#1A56DB] px-3 py-2 text-[11px] font-bold text-white hover:bg-blue-700">Copy link</button>
          <button type="button" onClick={shareFromDevice} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50">More sharing options</button>
          {message && <p role="status" className="mt-2 text-[10px] leading-4 text-slate-600">{message}</p>}
        </div>
      )}
    </div>
  );
}