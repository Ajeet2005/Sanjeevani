/*
 * MedicinesPage.jsx — Medicines Catalog Landing Page
 * Designed following ePharmacy catalog layout with Sanjeevani brand tokens:
 * - Health Concern Categories from reference:
 *   Diabetes, Stomach & Gut, Respiratory Care, Bone & Joints, Skin & Haircare, Women's Wellness, Cardiac, Pain Relief
 * - Left sticky filter sidebar with Price Checkpoint Slider (0 -> 500 -> 1000 -> 2000 -> 5000)
 * - NO popular brackets (clean checkpoint slider only)
 * - Right product grid with 4 items per row on desktop
 * - Real medicines with Rx validation badges, Nepal Rs pricing, wishlist, and cart integration
 */

import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import WishlistHeartButton from '../../components/common/WishlistHeartButton.jsx';
import CategoryHeroBanner from '../../components/common/CategoryHeroBanner.jsx';
import {
  MEDICINES,
  MEDICINE_CATEGORIES,
  MEDICINE_PRICE_CHECKPOINTS,
  MEDICINE_BRANDS,
  MEDICINE_TAGS,
} from '../../data/medicines.js';

const CATEGORY_PAGE_CONTENT = {
  '/medicines': {
    breadcrumb: 'Medicines (OTC & Rx)',
    eyebrow: 'Trusted pharmacy partners',
    title: 'Medicines (OTC & Rx)',
    description: 'Browse everyday OTC essentials and prescription medicines from verified pharmacy partners.',
    category: 'medicines',
    ctaLabel: 'Browse medicines',
  },
  '/health-devices': {
    breadcrumb: 'Health Devices',
    eyebrow: 'Everyday monitoring essentials',
    title: 'Health Devices',
    description: 'Explore practical health-monitoring and daily-care devices for home use.',
    category: 'devices',
    ctaLabel: 'Explore devices',
  },
  '/healthcare': {
    breadcrumb: 'Healthcare Essentials',
    eyebrow: 'Care for everyday needs',
    title: 'Healthcare Essentials',
    description: 'Find useful personal-care and wellness supplies for your everyday routine.',
    category: 'healthcare',
    ctaLabel: 'Explore essentials',
  },
  '/offers': {
    breadcrumb: 'Offers',
    eyebrow: 'Sanjeevani marketplace offers',
    title: 'Offers & Savings',
    description: 'Browse current offers across medicines and healthcare essentials.',
    category: 'offers',
    ctaLabel: 'View offers',
  },
};

export default function MedicinesPage() {
  const { addToCart } = useCart();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const pageContent = CATEGORY_PAGE_CONTENT[location.pathname] || CATEGORY_PAGE_CONTENT['/medicines'];
  const showHealthConcernCategories = location.pathname === '/medicines';
  const recentlyViewedMedicine = MEDICINES.find((medicine) => medicine.id === 'med-1');

  // Read initial category from URL (e.g. from homepage 'Shop by Health Concern')
  const initialCategoryParam = searchParams.get('category');
  const normalizedInitialCategory = useMemo(() => {
    if (!initialCategoryParam) return 'all';
    // map common aliases
    if (initialCategoryParam === 'digestive') return 'stomach';
    return initialCategoryParam;
  }, [initialCategoryParam]);

  // ─── Filter States (Multiple category & brand selection supported) ───
  const [selectedCategories, setSelectedCategories] = useState(
    normalizedInitialCategory !== 'all' ? [normalizedInitialCategory] : []
  );
  const [priceCheckpointIndex, setPriceCheckpointIndex] = useState(4); // default 5000 (shows up to Rs 5000)
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandSearchQuery, setBrandSearchQuery] = useState('');
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [selectedTag, setSelectedTag] = useState(null);
  const [sortBy, setSortBy] = useState('popularity');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // ─── Interactive UI States ───
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Sync state if URL query param changes
  useEffect(() => {
    if (normalizedInitialCategory && normalizedInitialCategory !== 'all') {
      setSelectedCategories([normalizedInitialCategory]);
    }
  }, [normalizedInitialCategory]);

  // Scroll to top on page mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle add to cart with animated feedback
  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!addToCart(product)) return;
    setRecentlyAddedId(product.id);
    showToast(`Added ${product.name.slice(0, 24)}... to cart`);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Category toggle (supports multiple selection)
  const toggleCategory = (catId) => {
    if (catId === 'all') {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId]
    );
  };

  // Filtered brands based on search input
  const visibleBrands = useMemo(() => {
    let list = MEDICINE_BRANDS;
    if (brandSearchQuery.trim()) {
      list = list.filter((item) =>
        item.brand.toLowerCase().includes(brandSearchQuery.toLowerCase())
      );
    }
    if (!showAllBrands && !brandSearchQuery.trim()) {
      return list.slice(0, 6);
    }
    return list;
  }, [brandSearchQuery, showAllBrands]);

  // Brand toggle (supports multiple selection)
  const toggleBrand = (brandName) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
  };

  // Tag toggle
  const toggleTag = (tag) => {
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategories([]);
    setPriceCheckpointIndex(4); // Reset to Rs 5000 (show all)
    setSelectedBrands([]);
    setBrandSearchQuery('');
    setSelectedTag(null);
    setSortBy('popularity');
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    priceCheckpointIndex !== 4 ||
    selectedBrands.length > 0 ||
    selectedTag !== null ||
    brandSearchQuery !== '';

  // ─── Filter & Sort Products ───
  const filteredMedicines = useMemo(() => {
    let list = [...MEDICINES];

    // Filter by Subcategories (Multiple selection support)
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }

    // Filter by Price Slider Checkpoint (0 -> 500 -> 1000 -> 2000 -> 5000)
    if (priceCheckpointIndex < 4) {
      const maxAllowedPrice = MEDICINE_PRICE_CHECKPOINTS[priceCheckpointIndex].value;
      list = list.filter((p) => p.price <= maxAllowedPrice);
    }

    // Filter by Brands (Multiple selection support)
    if (selectedBrands.length > 0) {
      list = list.filter((p) => selectedBrands.includes(p.brand));
    }

    // Filter by Tag
    if (selectedTag) {
      list = list.filter((p) => p.tags && p.tags.includes(selectedTag));
    }

    // Sort Products
    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'discount') {
      list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    }

    return list;
  }, [selectedCategories, priceCheckpointIndex, selectedBrands, selectedTag, sortBy]);

  // ─── ePharmacy Style Filter Card Content ───
  const FilterContent = (
    <div className="flex flex-col text-sm">
      {/* 1. Header: Filters icon + Title + Reset link */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <svg
            className="w-4 h-4 text-slate-800"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          <span className="text-[17px] font-extrabold text-slate-900 tracking-tight font-[var(--font-heading)]">
            Filters
          </span>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className={`text-xs font-bold transition-colors select-none ${
            hasActiveFilters
              ? 'text-[var(--color-primary)] hover:underline cursor-pointer'
              : 'text-slate-400 cursor-default'
          }`}
        >
          Reset
        </button>
      </div>

      {/* 2. PRICE Block: Checkpoint Slider (0 -> 500 -> 1000 -> 2000 -> 5000) (NO popular brackets) */}
      <div className="border-t border-slate-100 pt-3.5 pb-2.5 first-of-type:border-t-0 first-of-type:pt-2.5">
        <div className="flex items-center justify-between mb-2">
          <h5 className="text-[11.5px] font-black uppercase tracking-[0.12em] text-slate-400">
            Price
          </h5>
          <span className="text-[11px] font-extrabold text-[var(--color-primary)] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
            {priceCheckpointIndex === 4
              ? 'All (Up to Rs 5,000)'
              : `Up to Rs ${MEDICINE_PRICE_CHECKPOINTS[priceCheckpointIndex].value.toLocaleString()}`}
          </span>
        </div>

        {/* Checkpoint Slider with custom styling */}
        <div className="pt-2 pb-1 px-1">
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={4}
              step={1}
              value={priceCheckpointIndex}
              onChange={(e) => setPriceCheckpointIndex(Number(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)] z-10 relative bg-transparent"
              style={{
                background: `linear-gradient(to right, var(--color-primary) ${(priceCheckpointIndex / 4) * 100}%, #e2e8f0 ${(priceCheckpointIndex / 4) * 100}%)`,
              }}
              aria-label="Price range checkpoint slider"
            />
          </div>

          {/* Checkpoint ticks and numeric labels (0, 500, 1000, 2000, 5000) */}
          <div className="flex justify-between items-center mt-2 px-0.5 select-none">
            {MEDICINE_PRICE_CHECKPOINTS.map((cp) => {
              const isPassed = cp.index <= priceCheckpointIndex;
              const isCurrent = cp.index === priceCheckpointIndex;
              return (
                <button
                  key={cp.index}
                  type="button"
                  onClick={() => setPriceCheckpointIndex(cp.index)}
                  className="flex flex-col items-center group cursor-pointer focus:outline-none"
                  title={`Set price limit to Rs ${cp.value}`}
                >
                  <span
                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'bg-[var(--color-primary)] scale-125 ring-2 ring-blue-200'
                        : isPassed
                        ? 'bg-[var(--color-primary)]'
                        : 'bg-slate-300 group-hover:bg-slate-400'
                    }`}
                  />
                  <span
                    className={`text-[10px] mt-1 transition-colors ${
                      isCurrent
                        ? 'font-extrabold text-[var(--color-primary)]'
                        : isPassed
                        ? 'font-semibold text-slate-700'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  >
                    {cp.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. CATEGORY Block: Health Concern Categories from Image 1 */}
      <div className="border-t border-slate-100 pt-3.5 pb-2">
        <h5 className="text-[11.5px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2.5">
          Health Concerns
        </h5>
        <div className="space-y-1">
          {MEDICINE_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
            const isChecked = selectedCategories.includes(cat.id);
            return (
              <div
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`flex items-center gap-2.5 py-1.5 px-1.5 rounded-lg cursor-pointer transition-colors select-none group ${
                  isChecked ? 'bg-blue-50/60 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-all flex-shrink-0 ${
                    isChecked
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-xs'
                      : 'border-slate-300 bg-white group-hover:border-[var(--color-primary)]'
                  }`}
                >
                  {isChecked && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-[13px] text-slate-700 group-hover:text-[var(--color-primary)] transition-colors flex-1 truncate">
                  {cat.label}
                </span>
                <span className="text-[11.5px] text-slate-400 font-normal ml-auto flex-shrink-0">
                  {cat.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. MANUFACTURER Block with Search, Checkboxes & Counts */}
      <div className="border-t border-slate-100 pt-3.5 pb-2">
        <h5 className="text-[11.5px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2">
          Manufacturer
        </h5>

        {/* Brand search input */}
        <div className="relative mb-2.5">
          <svg
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={brandSearchQuery}
            onChange={(e) => setBrandSearchQuery(e.target.value)}
            placeholder="Search brands"
            className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-gray-400 focus:bg-white transition-colors bg-slate-50/50"
          />
          {brandSearchQuery && (
            <button
              onClick={() => setBrandSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* Brand checklist */}
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1 no-scrollbar">
          {visibleBrands.length === 0 ? (
            <p className="text-xs text-slate-400 py-1">No brands found</p>
          ) : (
            visibleBrands.map(({ brand, count }) => {
              const isChecked = selectedBrands.includes(brand);
              return (
                <div
                  key={brand}
                  onClick={() => toggleBrand(brand)}
                  className={`flex items-center gap-2.5 py-1 px-1.5 rounded-lg cursor-pointer transition-colors select-none group ${
                    isChecked ? 'bg-blue-50/60 font-semibold' : 'hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-all flex-shrink-0 ${
                      isChecked
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-xs'
                        : 'border-slate-300 bg-white group-hover:border-[var(--color-primary)]'
                    }`}
                  >
                    {isChecked && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-[13px] text-slate-700 group-hover:text-[var(--color-primary)] transition-colors flex-1 truncate">
                    {brand}
                  </span>
                  <span className="text-[11.5px] text-slate-400 font-normal ml-auto flex-shrink-0">
                    {count}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {MEDICINE_BRANDS.length > 6 && !brandSearchQuery && (
          <button
            type="button"
            onClick={() => setShowAllBrands(!showAllBrands)}
            className="mt-2 text-[12.5px] font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            {showAllBrands ? 'Show less' : `Show all ${MEDICINE_BRANDS.length} brands`}
          </button>
        )}
      </div>

      {/* 5. TAGS Block */}
      <div className="border-t border-slate-100 pt-3.5 pb-2">
        <h5 className="text-[11.5px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2.5">
          Tags
        </h5>
        <div className="flex flex-wrap gap-1.5">
          {MEDICINE_TAGS.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`text-[11.5px] px-3 py-1 rounded-full border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] font-bold shadow-xs'
                    : 'bg-blue-50/50 text-[var(--color-primary)] border-blue-200 hover:bg-blue-100 hover:border-blue-300 font-medium'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. RECENTLY VIEWED PRODUCTS Block */}
      <div className="border-t border-slate-100 pt-3.5">
        <h5 className="text-[11.5px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2.5">
          Recently viewed products
        </h5>
        <div className="flex items-center gap-3 p-2.5 bg-slate-50/80 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors">
          <img
            src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=100&auto=format&fit=crop&q=80"
            alt="Metformin Hydrochloride 500mg"
            className="w-12 h-12 object-contain rounded-xl bg-white p-1 border border-slate-100 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h6 className="text-xs font-bold text-slate-900 truncate">
              Metformin HCl 500mg
            </h6>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 font-bold text-amber-600">
                <span>★</span>
                <span className="text-slate-800">{recentlyViewedMedicine?.rating}</span>
                <span className="font-normal text-slate-400">({recentlyViewedMedicine?.reviewsCount})</span>
              </span>
              {recentlyViewedMedicine?.requiresPrescription && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-bold text-amber-900">
                  <span>℞</span>
                  <span>Rx Only</span>
                </span>
              )}
            </div>
            <span className="mt-1 block text-xs font-black text-slate-900">Rs. 180.00</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-gray-50)] pb-16 pt-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 animate-bounce">
          <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation: Home › Categories › Medicines */}
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-1.5 text-xs text-gray-500">
            <li>
              <Link to="/" className="hover:text-[var(--color-primary)] transition-colors">
                Home
              </Link>
            </li>
            <li className="text-gray-300">›</li>
            <li className="text-gray-400">Categories</li>
            <li className="text-gray-300">›</li>
            <li className="text-gray-900 font-semibold" aria-current="page">{pageContent.breadcrumb}</li>
          </ol>
        </nav>

        <CategoryHeroBanner
          category={pageContent.category}
          eyebrow={pageContent.eyebrow}
          title={pageContent.title}
          description={pageContent.description}
          targetId="medicine-products"
          ctaLabel={pageContent.ctaLabel}
        />

        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            {showHealthConcernCategories && (
              <h2 className="text-sm font-bold text-gray-900">Shop by health concern</h2>
            )}
            <div className={`md:hidden flex items-center gap-2 ${showHealthConcernCategories ? '' : 'ml-auto'}`}>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-800 shadow-xs transition-colors hover:border-[var(--color-primary)]"
              >
                <svg className="h-4 w-4 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                <span>Filters {hasActiveFilters && '(Active)'}</span>
              </button>
            </div>
          </div>
          {showHealthConcernCategories && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {MEDICINE_CATEGORIES.map((cat) => {
                const isSelected =
                  cat.id === 'all'
                    ? selectedCategories.length === 0
                    : selectedCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all duration-200 cursor-pointer select-none ${
                      isSelected
                        ? 'bg-[var(--color-primary)] text-white font-bold shadow-xs'
                        : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 font-medium'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ─── Main Content Area: Left Sticky Sidebar + Right 4-Column Grid ─── */}
        <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start relative">
          
          {/* Desktop & Tablet Sticky Sidebar (.ep-filters style) */}
          <aside
            className="hidden md:block w-64 lg:w-72 xl:w-80 flex-shrink-0 sticky top-24 self-start"
            aria-label="Product Filters"
          >
            <div className="bg-white border border-slate-200/80 rounded-[22px] p-5 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)] max-h-[calc(100vh-120px)] overflow-y-auto no-scrollbar">
              {FilterContent}
            </div>
          </aside>

          {/* Mobile Filter Drawer */}
          {isMobileFilterOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden bg-black/40 backdrop-blur-xs animate-fade-in">
              <div className="w-5/6 max-w-sm bg-white h-full p-5 overflow-y-auto shadow-2xl ml-auto flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
                    <span className="font-bold text-gray-900 text-lg">Filter Medicines</span>
                    <button
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="p-1 rounded-full text-gray-400 hover:text-gray-700"
                    >
                      ✕
                    </button>
                  </div>
                  {FilterContent}
                </div>
                <div className="pt-4 border-t border-gray-100 mt-6 flex gap-2">
                  <button
                    onClick={() => {
                      resetFilters();
                      setIsMobileFilterOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Right Product Grid Area */}
          <main id="medicine-products" className="flex-1 w-full min-w-0 scroll-mt-24">
            {/* Top Toolbar: Count & Sort */}
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-gray-900">Available Medicines</span>
                <span className="text-xs text-gray-400">({filteredMedicines.length} items)</span>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort-dropdown" className="text-xs text-gray-500 font-medium">
                  Sort by:
                </label>
                <select
                  id="sort-dropdown"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[var(--color-primary)] cursor-pointer"
                >
                  <option value="popularity">Popularity</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                  <option value="discount">Discount (% Off)</option>
                </select>
              </div>
            </div>

            {/* Match the supplements catalog: three products per row on wide screens */}
            {filteredMedicines.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {filteredMedicines.map((medicine) => {
                  const isJustAdded = recentlyAddedId === medicine.id;

                  return (
                    <div
                      key={medicine.id}
                      className="bg-white border border-gray-100 rounded-3xl p-3.5 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative select-none hover:-translate-y-0.5"
                    >
                      <div className="mb-1 flex min-h-8 items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-1">
                          {medicine.discountPercent > 0 && (
                            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700">
                              {medicine.discountPercent}% OFF
                            </span>
                          )}
                        </div>
                        <WishlistHeartButton
                          product={medicine}
                          onToggle={(isAdded) => showToast(isAdded ? 'Added to your wishlist' : 'Removed from wishlist')}
                          className="h-7 w-7"
                        />
                      </div>

                      {/* Clean Product Image Container */}
                      <Link
                        to={`/product/${medicine.id}`}
                        className="w-full h-36 rounded-2xl bg-white border border-gray-50 flex items-center justify-center p-3 overflow-hidden my-2 group-hover:scale-105 transition-transform duration-300"
                      >
                        <img
                          src={medicine.image}
                          alt={medicine.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain filter drop-shadow-sm"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80';
                          }}
                        />
                      </Link>

                      {/* Product Content Details */}
                      <div className="flex-1 flex flex-col justify-between mt-1">
                        <div>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                            {medicine.brand}
                          </span>
                          <Link to={`/product/${medicine.id}`} className="block">
                            <h3
                              className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 mt-0.5 group-hover:text-[var(--color-primary)] transition-colors"
                              title={medicine.name}
                            >
                              {medicine.name}
                            </h3>
                          </Link>
                          <p className="text-[11px] text-gray-400 mt-0.5 truncate">{medicine.unit}</p>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md">
                            <span>★</span>
                            <span className="text-gray-800">{medicine.rating}</span>
                            <span className="text-gray-400 font-normal">({medicine.reviewsCount})</span>
                          </div>
                          {medicine.requiresPrescription && (
                            <span
                              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900"
                              title="Prescription Required"
                            >
                              <span>℞</span>
                              <span>Rx Only</span>
                            </span>
                          )}
                        </div>

                        {/* Price & Action Button */}
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-sm sm:text-base font-black text-gray-900 font-[var(--font-heading)]">
                                Rs. {medicine.price.toFixed(2)}
                              </span>
                              {medicine.mrp && medicine.mrp > medicine.price && (
                                <span className="text-[11px] text-gray-400 line-through">
                                  Rs. {medicine.mrp.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Action Button: Rx Upload or Add */}
                          {medicine.requiresPrescription ? (
                            <Link
                              to="/upload-prescription"
                              className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-500 text-gray-950 font-extrabold text-[11px] rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <span>Upload Rx</span>
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => handleAddToCart(medicine, e)}
                              aria-label={`Add ${medicine.name} to cart`}
                              className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-base transition-all duration-200 active:scale-90 shadow-xs cursor-pointer ${
                                isJustAdded
                                  ? 'bg-emerald-500 text-white scale-110'
                                  : 'bg-[var(--color-primary-50)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white'
                              }`}
                            >
                              {isJustAdded ? (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13 5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-xs">
                <div className="w-16 h-16 bg-blue-50 text-[var(--color-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1">No medicines match your filter criteria</h3>
                <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
                  Try adjusting the price slider or select a different health concern category to browse more medicines.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
