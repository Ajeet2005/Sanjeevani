/*
 * SearchBar.jsx — Marketplace search with catalog suggestions
 * Routes product and equipment queries to their searchable catalog pages.
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getAllCatalogProducts } from '../../data/productCatalog.js';
import { RENTAL_EQUIPMENT } from '../../data/equipment.js';
import { getProductSuggestions } from '../../utils/productSearch.js';

function SearchBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const catalog = useMemo(() => getAllCatalogProducts(), []);
  const equipmentCatalog = useMemo(() => RENTAL_EQUIPMENT.map((item) => ({
    ...item,
    price: item.ratePerDay,
    vendorName: item.vendor,
    categoryLabel: item.category,
    searchKind: 'equipment',
  })), []);
  const suggestionCatalog = useMemo(() => [
    ...catalog.map((product) => ({ ...product, searchKind: 'product' })),
    ...equipmentCatalog,
  ], [catalog, equipmentCatalog]);
  const suggestions = getProductSuggestions(suggestionCatalog, query, 5);

  const handleSearch = (e, selectedQuery = query, selectedKind) => {
    e?.preventDefault();
    const value = selectedQuery.trim();
    if (!value) return;
    setQuery(value);
    setSuggestionsOpen(false);
    const hasProductMatches = getProductSuggestions(catalog, value, 1).length > 0;
    const hasEquipmentMatches = getProductSuggestions(equipmentCatalog, value, 1).length > 0;
    const path = selectedKind === 'equipment' || (!selectedKind && hasEquipmentMatches && !hasProductMatches)
      ? '/equipment'
      : '/search';
    navigate(`${path}?q=${encodeURIComponent(value)}`);
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full" role="search" aria-label="Search products">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--color-gray-200)] bg-white px-2 py-1 transition-colors duration-200 focus-within:border-[#1A56DB] focus-within:ring-2 focus-within:ring-blue-100">
        <svg className="ml-1 h-4 w-4 flex-shrink-0 text-[#1A56DB]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.34-4.34m1.84-5.16a7 7 0 11-14 0 7 7 0 0114 0Z" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSuggestionsOpen(true); }}
          onFocus={() => setSuggestionsOpen(true)}
          onBlur={() => window.setTimeout(() => setSuggestionsOpen(false), 120)}
          placeholder={t('nav.searchMedicines')}
          className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-[var(--color-gray-800)] placeholder:text-[var(--color-gray-400)] focus:outline-none"
          aria-label="Search the Sanjeevani marketplace"
        />

        {query && (
          <button type="button" onClick={() => { setQuery(''); setSuggestionsOpen(false); }} className="flex-shrink-0 px-1 text-xs font-bold text-[var(--color-gray-500)] hover:text-[var(--color-primary)]" aria-label="Clear search">
            Clear
          </button>
        )}

        <button
          type="submit"
          className="flex-shrink-0 rounded-lg bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-[#0C2D7F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-1"
          aria-label="Search"
        >
          Search
        </button>
      </div>
      {suggestionsOpen && suggestions.length > 0 && (
        <div role="listbox" aria-label="Search suggestions" className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {suggestions.map((product) => (
            <button
              key={`${product.searchKind}-${product.id}`}
              type="button"
              role="option"
              aria-selected="false"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => handleSearch(null, product.name, product.searchKind)}
              className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-blue-50"
            >
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-slate-800">{product.name}</span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">{product.searchKind === 'equipment' ? 'Medical equipment rental' : product.brand || product.categoryLabel} · {product.vendorName || product.vendor}</span>
              </span>
              <span className="shrink-0 text-[10px] font-bold text-[#1A56DB]">View results</span>
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

export default SearchBar;
