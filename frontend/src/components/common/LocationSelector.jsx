/* Fixed display location; location selection is not available in this experience. */
function LocationSelector({ compact = false }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg ${compact ? 'gap-1 px-2 py-1.5 text-xs' : 'gap-1.5 px-3 py-2 text-sm'}`}
      role="img"
      aria-label="Delivery location: Kathmandu"
    >
      {/* Map pin icon */}
      <svg className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} text-[var(--color-primary)]`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <span className="max-w-[100px] truncate font-medium text-[var(--color-gray-700)]" aria-hidden="true">
        Kathmandu
      </span>
    </span>
  );
}

export default LocationSelector;
