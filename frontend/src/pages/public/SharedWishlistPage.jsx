import { Link, useSearchParams } from 'react-router-dom';
import { useCurrency } from '../../context/currencyStore.js';
import { parseSharedWishlist } from '../../utils/engagementStore.js';

export default function SharedWishlistPage() {
  const [searchParams] = useSearchParams();
  const { formatPrice } = useCurrency();
  const items = parseSharedWishlist(searchParams.get('items'));

  return (
    <main className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500"><Link to="/" className="hover:text-[#1A56DB]">Home</Link><span className="mx-2">/</span><span className="font-semibold text-slate-800">Shared wishlist</span></nav>
        <header className="rounded-2xl bg-[#0C2D7F] px-5 py-7 text-white sm:px-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Sanjeevani marketplace</p>
          <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">A wishlist shared with you</h1>
          <p className="mt-2 text-sm text-blue-100">Saved products selected by someone you know.</p>
        </header>

        {items.length ? (
          <section aria-label="Shared saved products" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isRental = item.wishlistType === 'rental';
              const price = isRental ? item.ratePerDay || item.price : item.price;
              const link = isRental ? '/equipment' : `/product/${encodeURIComponent(item.id)}`;
              return (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <Link to={link} className="flex h-44 items-center justify-center bg-blue-50/70 p-5">
                    {item.image ? <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" loading="lazy" /> : <span className="text-sm font-bold text-slate-400">Product image unavailable</span>}
                  </Link>
                  <div className="p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1A56DB]">{isRental ? 'Equipment rental' : item.brand || 'Saved product'}</p>
                    <Link to={link} className="mt-1 block line-clamp-2 text-sm font-bold text-slate-900 hover:text-[#1A56DB]">{item.name}</Link>
                    <p className="mt-1 text-[11px] text-slate-500">{isRental ? `Refundable deposit: ${formatPrice(item.refundableDeposit)}` : item.unit}</p>
                    <p className="mt-3 font-[var(--font-heading)] text-base font-extrabold text-slate-900">{formatPrice(price)}{isRental && <span className="text-[10px] font-semibold text-slate-500"> / day</span>}</p>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <h2 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900">This wishlist link is unavailable</h2>
            <p className="mt-2 text-sm text-slate-500">The shared list may be incomplete. Ask the sender to create and share a new link.</p>
          </section>
        )}

        <div className="mt-6 text-center"><Link to="/medicines" className="inline-flex rounded-xl bg-[#1A56DB] px-5 py-3 text-xs font-bold text-white hover:bg-blue-700">Browse Sanjeevani products</Link></div>
      </div>
    </main>
  );
}