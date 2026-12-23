/*
 * JournalNavbar.jsx — Dedicated minimal header for Sanjeevani Health Journal (/blog)
 * Inspired by reference journal UI: Clean, publication-focused, using the official Sanjeevani stethoscope logo.
 */
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SanjeevaniLogo from '../common/SanjeevaniLogo.jsx';

export default function JournalNavbar() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/blog?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/blog');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
        {/* Left: Official Stethoscope Logo */}
        <Link to="/" className="flex items-center gap-3 group flex-shrink-0 py-1" aria-label="Sanjeevani marketplace home">
          <SanjeevaniLogo className="h-11 sm:h-13 w-auto transition-transform duration-200 group-hover:scale-[1.02]" />
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[var(--color-primary)] border border-blue-100 hidden sm:inline-block">
            Journal
          </span>
        </Link>

        {/* Center: Search articles, guides, and news */}
        <div className="hidden md:flex items-center flex-1 max-w-lg mx-6">
          <form onSubmit={handleSearch} className="w-full" role="search" aria-label="Search articles">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--color-gray-200)] bg-white px-2 py-1 transition-colors duration-200 focus-within:border-[#1A56DB] focus-within:ring-2 focus-within:ring-blue-100">
              <svg className="ml-1 h-4 w-4 flex-shrink-0 text-[#1A56DB]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.34-4.34m1.84-5.16a7 7 0 11-14 0 7 7 0 0114 0Z" />
              </svg>
              <input
                type="search"
                placeholder="Search articles, guides, and news..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-[var(--color-gray-800)] placeholder:text-[var(--color-gray-400)] focus:outline-none"
                aria-label="Search articles, guides, and news"
              />
              <button
                type="submit"
                className="flex-shrink-0 rounded-lg bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white transition-colors duration-200 hover:bg-[#0C2D7F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-1"
                aria-label="Search"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Right: Quick actions */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <Link
            to="/login"
            className="text-xs font-bold text-white bg-[#1A56DB] hover:bg-[#0C2D7F] flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
            <span>Log in</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
