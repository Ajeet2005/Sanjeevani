import { useId } from 'react';

export default function InvoiceDownloadAction({
  available,
  onClick,
  children,
  className,
  availableClassName = '',
  disabledClassName,
  wrapperClassName = 'block w-full',
  unavailableMessage = 'Available after every item has been delivered.',
}) {
  const tooltipId = useId();

  return (
    <span
      className={`group relative ${wrapperClassName}`}
      tabIndex={available ? undefined : 0}
      role={available ? undefined : 'group'}
      aria-label={available ? undefined : 'Invoice unavailable'}
      aria-describedby={available ? undefined : tooltipId}
    >
      <button
        type="button"
        disabled={!available}
        onClick={onClick}
        className={`${className} ${available ? availableClassName : disabledClassName || ''}`}
      >
        {children}
      </button>
      {!available && (
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-medium leading-4 text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
        >
          {unavailableMessage}
        </span>
      )}
    </span>
  );
}
