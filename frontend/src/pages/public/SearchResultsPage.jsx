import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../../components/common/ProductCard.jsx';
import { getAllCatalogProducts } from '../../data/productCatalog.js';
import { searchProducts } from '../../utils/productSearch.js';

const EMPTY_FILTERS = {
  category: '',
  brand: '',
  vendor: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  inStockOnly: false,
};

function uniqueValues(products, getValue) {
  return [...new Set(products.map(getValue).filter(Boolean))].sort((first, second) => first.localeCompare(second));
}

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState('relevance');
  const catalog = useMemo(() => getAllCatalogProducts(), []);
  const categories = useMemo(() => uniqueValues(catalog, (product) => product.categoryLabel || product.category), [catalog]);
  const brands = useMemo(() => uniqueValues(catalog, (product) => product.brand), [catalog]);
  const vendors = useMemo(() => uniqueValues(catalog, (product) => product.vendorName || product.vendor), [catalog]);
  const results = useMemo(() => searchProducts(catalog, query, filters, sortBy), [catalog, query, filters, sortBy]);

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = query.trim();
    setSearchParams(nextQuery ? { q: nextQuery } : {}, { replace: true });
  };
  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSortBy('relevance');
  };
  const clearSearch = () => {
    clearFilters();
    setSearchParams({});
  };

  return (
    <main className="min-h-screen bg-[var(--color-gray-50)] py-6 sm:py-9">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500">
          <Link to="/" className="hover:text-[#1A56DB]">Home</Link><span className="mx-2">/</span><span className="font-semibold text-slate-800" aria-current="page">Search</span>
        </nav>

        <header className="rounded-2xl bg-[#0C2D7F] px-5 py-6 text-white sm:px-8 sm:py-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-200">Sanjeevani marketplace</p>
          <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">Find the right product</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Search medicines and healthcare essentials from marketplace partners. Prescription products are clearly marked in their details.</p>
          <form onSubmit={submitSearch} role="search" className="mt-5 flex max-w-3xl gap-2">
            <label htmlFor="marketplace-search" className="sr-only">Search products</label>
            <input id="marketplace-search" type="search" value={query} onChange={(event) => setSearchParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} placeholder="Name, brand, category, or vendor" className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/30 bg-white px-4 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-200" />
            <button type="submit" className="min-h-11 rounded-xl bg-white px-4 text-xs font-extrabold text-[#0C2D7F] hover:bg-blue-50">Search</button>
          </form>
        </header>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Search filters">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Filters</h2>
              <button type="button" onClick={clearFilters} className="text-[11px] font-bold text-[#1A56DB] hover:underline">Clear filters</button>
            </div>
            <div className="mt-4 space-y-4">
              <label className="block text-xs font-bold text-slate-700">Category
                <select value={filters.category} onChange={(event) => updateFilter('category', event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
                  <option value="">All categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">Brand
                <select value={filters.brand} onChange={(event) => updateFilter('brand', event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
                  <option value="">All brands</option>{brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">Vendor
                <select value={filters.vendor} onChange={(event) => updateFilter('vendor', event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
                  <option value="">All vendors</option>{vendors.map((vendor) => <option key={vendor} value={vendor}>{vendor}</option>)}
                </select>
              </label>
              <fieldset>
                <legend className="text-xs font-bold text-slate-700">Price range (Rs.)</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <label className="sr-only" htmlFor="minimum-price">Minimum price</label>
                  <input id="minimum-price" type="number" min="0" inputMode="numeric" value={filters.minPrice} onChange={(event) => updateFilter('minPrice', event.target.value)} placeholder="Min" className="min-h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-xs" />
                  <label className="sr-only" htmlFor="maximum-price">Maximum price</label>
                  <input id="maximum-price" type="number" min="0" inputMode="numeric" value={filters.maxPrice} onChange={(event) => updateFilter('maxPrice', event.target.value)} placeholder="Max" className="min-h-10 min-w-0 rounded-lg border border-slate-200 px-3 text-xs" />
                </div>
              </fieldset>
              <label className="block text-xs font-bold text-slate-700">Minimum rating
                <select value={filters.minRating} onChange={(event) => updateFilter('minRating', event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
                  <option value="">Any rating</option><option value="4">4★ and above</option><option value="4.5">4.5★ and above</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={filters.inStockOnly} onChange={(event) => updateFilter('inStockOnly', event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#1A56DB] focus:ring-[#1A56DB]" />
                In stock only
              </label>
            </div>
          </aside>

          <section aria-labelledby="search-results-heading" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="search-results-heading" className="font-[var(--font-heading)] text-lg font-extrabold text-slate-900">{query ? `Results for “${query}”` : 'Marketplace products'}</h2>
                <p className="mt-1 text-xs text-slate-500" aria-live="polite">{results.length} {results.length === 1 ? 'product' : 'products'} found</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">Sort by
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800">
                  <option value="relevance">Relevance</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="newest">Newest arrivals</option><option value="highest-rated">Highest rated</option>
                </select>
              </label>
            </div>

            {results.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((product) => <ProductCard key={product.id} product={product} className="w-full" />)}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
                <h3 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900">No matching products found</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Try another product name, brand, category, or vendor, or clear your filters to broaden the results.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={clearFilters} className="rounded-xl border border-[#1A56DB] px-4 py-2.5 text-xs font-bold text-[#1A56DB] hover:bg-blue-50">Clear filters</button>
                  <button type="button" onClick={clearSearch} className="rounded-xl bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Clear search</button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}