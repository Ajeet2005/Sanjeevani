/*
 * BlogPage.jsx — Sanjeevani Health Journal (/blog)
 * Powered by Sanity CMS with category pills, sticky filter sidebar (Categories + Topics),
 * search, and 3-column article grid blended with Sanjeevani healthcare blue tones.
 */
import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAllPosts, urlFor } from '../../lib/sanity.js';

const JOURNAL_CATEGORIES = [
  'All Articles',
  'Medicine & Pharmacy',
  'Health & Wellness',
  'Healthcare Awareness',
  'Patient Safety',
  'Home Healthcare',
  'Elderly Care',
  'Home Care Guides',
];

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function BlogPage() {
  const [searchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState('');
  const [catOpen, setCatOpen] = useState(true);
  const [tagOpen, setTagOpen] = useState(true);
  const [showAllCats, setShowAllCats] = useState(false);
  const pillRowRef = useRef(null);
  const scrollPills = (direction) => {
    const el = pillRowRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.7, 180), behavior: 'smooth' });
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    getAllPosts()
      .then((data) => {
        if (active) {
          setPosts(Array.isArray(data) ? data : []);
          setFetchError('');
        }
      })
      .catch((err) => {
        console.error('Error fetching articles from Sanity:', err);
        if (active) {
          setPosts([]);
          setFetchError('Articles could not be loaded right now. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retryCount]);

  const categories = useMemo(() => {
    const counts = new Map();
    posts.forEach((p) => {
      (p.categories || []).forEach((c) => {
        if (c?.title) counts.set(c.title, (counts.get(c.title) || 0) + 1);
      });
    });
    return Array.from(counts.entries()).map(([title, count]) => ({ title, count }));
  }, [posts]);

  const tags = useMemo(() => {
    const set = new Set();
    posts.forEach((p) => (p.tags || []).forEach((t) => t && set.add(t)));
    return Array.from(set);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat =
        selectedCategory === 'All' ||
        (p.categories || []).some((c) => c?.title === selectedCategory);
      const matchTag = !selectedTag || (p.tags || []).includes(selectedTag);
      const matchQuery =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchTag && matchQuery;
    });
  }, [posts, selectedCategory, selectedTag, searchQuery]);

  const pillCategories = useMemo(() => {
    const list = [...JOURNAL_CATEGORIES];
    categories.forEach((cat) => {
      if (!list.includes(cat.title)) list.push(cat.title);
    });
    return list;
  }, [categories]);

  const activePill = selectedCategory === 'All' ? 'All Articles' : selectedCategory;

  const handleCategoryPill = (category) => {
    setSelectedCategory(category === 'All Articles' ? 'All' : category);
  };

  const visibleCategories = showAllCats ? categories : categories.slice(0, 7);
  const hasFilters = selectedCategory !== 'All' || selectedTag !== '' || searchQuery !== '';

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedTag('');
    setSearchQuery('');
  };

  const retryLoadingArticles = () => {
    setFetchError('');
    setLoading(true);
    setRetryCount((current) => current + 1);
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* ─── Sanjeevani Health Journal Banner ─── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F8FAFC] via-[#F1F5F9] to-[#E8F0FE] border border-slate-200/80 shadow-sm">
          {/* Background Decorative Waves & Medical Graphics (Sanjeevani Deep Blue #0F3D8A) */}
          <svg
            className="absolute right-0 top-0 h-full w-3/5 pointer-events-none"
            viewBox="0 0 600 300"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Main Sweeping Deep Sanjeevani Blue Wave */}
            <path
              d="M140 300 C 260 280, 380 140, 600 60 L 600 160 C 420 210, 310 295, 220 300 Z"
              fill="#0F3D8A"
            />
            {/* Secondary Lighter Blue Accent Wave */}
            <path
              d="M80 300 C 210 270, 340 110, 600 10 L 600 45 C 360 130, 240 280, 120 300 Z"
              fill="#1E56B0"
              opacity="0.85"
            />
            {/* Soft Background Wash */}
            <path
              d="M280 300 C 390 250, 480 180, 600 150 L 600 300 Z"
              fill="#DCE7F9"
            />

            {/* Subtle Medical Plus Icons */}
            <path
              d="M360 45 H372 V33 H382 V45 H394 V55 H382 V67 H372 V55 H360 Z"
              fill="#CBD8EE"
            />
            <path
              d="M250 110 H258 V102 H264 V110 H272 V116 H264 V124 H258 V116 H250 Z"
              fill="#D8E3F5"
            />

            {/* Subtle ECG Heartbeat Line */}
            <path
              d="M270 155 H310 L320 135 L332 175 L344 125 L356 165 L365 155 H410"
              stroke="#CBD8EE"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Top Content Area */}
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between px-8 md:px-12 pt-10 pb-6 md:py-0 md:min-h-[230px]">
            {/* Left Text Block */}
            <div className="max-w-xl text-left py-4">
              <p className="text-xs md:text-sm font-bold tracking-wider uppercase text-[#0F3D8A] mb-2.5">
                SANJEEVANI HEALTH JOURNAL
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight font-[var(--font-heading)]">
                Practical guides for smarter everyday healthcare
              </h1>
            </div>

            {/* Right Doctor Image Cutout */}
            <div className="relative mt-4 md:mt-0 md:self-end flex-shrink-0">
              <img
                src="/images/sanjeevani-doctor.png"
                alt="Sanjeevani Healthcare Doctor"
                className="h-48 md:h-56 w-auto object-contain object-bottom drop-shadow-sm"
              />
            </div>
          </div>

          {/* Bottom Category Filter Bar */}
          <div className="relative z-10 bg-white/95 backdrop-blur-sm border-t border-slate-200/80 px-6 md:px-10 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollPills(-1)}
                aria-label="Previous categories"
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-colors hover:border-[#1A56DB] hover:text-[#1A56DB] cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <div ref={pillRowRef} className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
              {pillCategories.map((category) => {
                const isActive = activePill === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryPill(category)}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all cursor-pointer ${isActive
                        ? 'bg-[#1A56DB] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-[#1A56DB]'
                      }`}
                  >
                    {category}
                  </button>
                );
              })}
              </div>
              <button
                type="button"
                onClick={() => scrollPills(1)}
                aria-label="Next categories"
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 transition-colors hover:border-[#1A56DB] hover:text-[#1A56DB] cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* ─── Main 2-Column Layout ─── */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sticky Sidebar */}
          <aside className="w-full lg:w-64 flex-shrink-0 bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs lg:sticky lg:top-24 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                <svg className="w-4 h-4 text-[var(--color-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>Browse articles</span>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-gray-400 focus:bg-white transition-colors"
              />
              <svg className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Categories Section */}
            <div className="border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setCatOpen(!catOpen)}
                className="w-full flex items-center justify-between text-xs font-bold text-gray-800 mb-3 cursor-pointer"
              >
                <span>Categories</span>
                <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${catOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {catOpen && (
                <div className="space-y-1">
                  {categories.length === 0 ? (
                    <p className="text-xs text-gray-400">No categories yet</p>
                  ) : (
                    <>
                      {visibleCategories.map((cat) => {
                        const active = selectedCategory === cat.title;
                        return (
                          <button
                            key={cat.title}
                            type="button"
                            onClick={() => setSelectedCategory(active ? 'All' : cat.title)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${active
                                ? 'bg-blue-50 text-[var(--color-primary)] font-bold'
                                : 'text-gray-600 hover:bg-gray-50'
                              }`}
                          >
                            <span className="truncate">{cat.title}</span>
                            <span className="text-[11px] text-gray-400">{cat.count}</span>
                          </button>
                        );
                      })}
                      {categories.length > 7 && (
                        <button
                          type="button"
                          onClick={() => setShowAllCats(!showAllCats)}
                          className="w-full mt-2 py-1.5 px-3 rounded-lg border border-gray-200 text-[11px] font-semibold text-gray-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
                        >
                          {showAllCats ? 'Show fewer' : `Show more categories +${categories.length - 7}`}
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Topics / Tags Section */}
            <div className="border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setTagOpen(!tagOpen)}
                className="w-full flex items-center justify-between text-xs font-bold text-gray-800 mb-3 cursor-pointer"
              >
                <span>Topics</span>
                <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${tagOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {tagOpen && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.length === 0 ? (
                    <p className="text-xs text-gray-400">No topics yet</p>
                  ) : (
                    tags.map((tag) => {
                      const active = selectedTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(active ? '' : tag)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${active
                              ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                              : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                            }`}
                        >
                          #{tag}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Right Articles Grid */}
          <div className="flex-1 min-w-0">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-gray-900 font-[var(--font-heading)]">
                Latest articles
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {loading ? 'Loading articles...' : `${filteredPosts.length} ${filteredPosts.length === 1 ? 'article' : 'articles'}`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden animate-pulse">
                    <div className="aspect-[16/10] bg-gray-100" />
                    <div className="p-5 space-y-3">
                      <div className="h-4 w-24 bg-gray-100 rounded-full" />
                      <div className="h-5 w-full bg-gray-100 rounded" />
                      <div className="h-4 w-4/5 bg-gray-100 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : fetchError ? (
              <div role="alert" className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center shadow-xs sm:p-12">
                <h3 className="text-base font-bold text-amber-950">Journal articles are temporarily unavailable</h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-amber-900">{fetchError}</p>
                <button type="button" onClick={retryLoadingArticles} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--color-primary-600)]">Try again</button>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-200/80 p-12 text-center shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[var(--color-primary)] flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-gray-900">
                  {hasFilters ? 'No matching articles found' : 'No articles published yet'}
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  {hasFilters
                    ? 'Try clearing your active category, topic, or search filters.'
                    : 'Create and publish your first health article in Sanity Studio to see it appear here.'}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 px-4 py-2 bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl hover:bg-[var(--color-primary-600)] transition-colors cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredPosts.map((post) => {
                  const imgUrl = post.featuredImage
                    ? urlFor(post.featuredImage)?.width(700).height(440).url()
                    : null;
                  const avatarUrl = post.author?.image
                    ? urlFor(post.author.image)?.width(80).height(80).url()
                    : null;
                  const primaryCat = post.categories?.[0]?.title;

                  return (
                    <Link
                      key={post._id}
                      to={`/blog/${encodeURIComponent((post.slug || '').trim())}`}
                      className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-blue-200 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[16/10] bg-blue-50 overflow-hidden">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={post.featuredImage?.alt || post.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[var(--color-primary)]/40 text-xs font-semibold">
                              Sanjeevani Journal
                            </div>
                          )}
                        </div>

                        <div className="p-5 pb-3">
                          {primaryCat && (
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[var(--color-primary)] border border-blue-100 mb-2.5">
                              {primaryCat}
                            </span>
                          )}
                          <h3 className="text-base font-extrabold text-gray-900 line-clamp-2 leading-snug group-hover:text-[var(--color-primary)] transition-colors">
                            {post.title}
                          </h3>
                          {post.excerpt && (
                            <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                              {post.excerpt}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-gray-100 flex items-center gap-2.5">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={post.author?.name || 'Author'}
                            className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-blue-100 text-[var(--color-primary)] text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {(post.author?.name || 'S')[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-800 truncate">
                            {post.author?.name || 'Sanjeevani Editorial'}
                          </p>
                          <p className="text-[11px] text-gray-400 flex items-center gap-2">
                            {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
                            {post.readingTime && <span>• {post.readingTime} min read</span>}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
