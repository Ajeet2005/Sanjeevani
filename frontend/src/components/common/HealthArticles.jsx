/*
 * HealthArticles.jsx — Health awareness articles & education powered by Sanity CMS
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getLatestPosts, urlFor } from '../../lib/sanity.js';

export default function HealthArticles({ fullWidth = false }) {
  const { t } = useTranslation();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getLatestPosts(4)
      .then((data) => {
        if (active) setArticles(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={fullWidth ? 'w-full py-5' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6'} aria-label="Health Articles">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 font-[var(--font-heading)]">
            {t('sections.articlesTitle')}
          </h2>
          <p className="text-[11px] sm:text-xs text-gray-500">
            {t('sections.articlesSubtitle')}
          </p>
        </div>

        <Link
          to="/blog"
          className="text-xs font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1"
        >
          <span>{t('sections.viewAll')}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="w-full aspect-[16/9] bg-gray-100" />
              <div className="p-3 space-y-2">
                <div className="h-3 w-16 bg-gray-100 rounded" />
                <div className="h-4 w-full bg-gray-100 rounded" />
                <div className="h-3 w-4/5 bg-gray-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-sm font-semibold text-gray-700">No health articles published yet.</p>
          <p className="text-xs text-gray-500 mt-1">
            Publish posts in Sanity Studio to display them here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {articles.map((art) => {
            const imgUrl = art.featuredImage ? urlFor(art.featuredImage)?.width(600).height(400).url() : null;
            return (
              <Link
                key={art._id}
                to={`/blog/${encodeURIComponent((art.slug || '').trim())}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-md"
              >
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-gray-100 bg-blue-50">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={art.featuredImage?.alt || art.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[var(--color-primary)]/40">
                      Sanjeevani Journal
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <span className="text-[10px] font-medium text-gray-400">
                    {art.readingTime ? `${art.readingTime} min read` : 'Health Guide'}
                  </span>
                  <h3 className="mt-1 line-clamp-2 text-[13px] font-bold text-gray-900 transition-colors group-hover:text-[var(--color-primary)]">
                    {art.title}
                  </h3>
                  {art.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-gray-500">
                      {art.excerpt}
                    </p>
                  )}

                  <span className="mt-auto flex items-center gap-1 pt-3 text-[11px] font-bold text-[var(--color-primary)] transition-all group-hover:gap-2">
                    <span>Read guide</span>
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
