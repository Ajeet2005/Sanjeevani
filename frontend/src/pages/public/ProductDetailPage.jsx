/*
 * ProductDetailPage.jsx — Non-rental Product Detail View (/product/:id)
 * Matches the clean 2-column ePharmacy layout with Sanjeevani #1A56DB tones,
 * 4-thumbnail image gallery, Quantity stepper, Add to Cart / Buy Now (or Rx upload),
 * 3 trust cards, and 4 tabs: Description, Usage Instructions, Side Effects, Reviews.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getProductById, getProductReviews, getRelatedProducts } from '../../data/productCatalog.js';
import { formatValidDate, getApplicableOffersForProduct } from '../../utils/promoEngine.js';
import { useCart } from '../../context/CartContext.jsx';
import { useCurrency } from '../../context/currencyStore.js';
import ProductCard from '../../components/common/ProductCard.jsx';
import HealthArticles from '../../components/common/HealthArticles.jsx';
import WishlistHeartButton from '../../components/common/WishlistHeartButton.jsx';
import PromoCodeBarcode from '../../components/common/PromoCodeBarcode.jsx';
import ShareLinkMenu from '../../components/common/ShareLinkMenu.jsx';
import ProductQuestionsSection from '../../components/product/ProductQuestionsSection.jsx';
import { useAuth } from '../../context/authStore.js';
import { useMessaging } from '../../context/messagingStore.js';
import { useAccount } from '../../context/accountStore.js';
import { canReviewOrderItem } from '../../utils/orderFlow.js';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80';

const DETAIL_TABS = [
  { id: 'description', label: 'Description' },
  { id: 'usage', label: 'Usage Instructions' },
  { id: 'sideEffects', label: 'Side Effects' },
  { id: 'reviews', label: 'Reviews' },
];

export default function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}

function ProductDetailContent({ id }) {
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const { startVendorConversation } = useMessaging();
  const { account } = useAccount();
  const product = getProductById(id);
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const chatAfterLoginRef = useRef(false);
  const [chatNotice, setChatNotice] = useState('');

  useEffect(() => {
    if (!chatAfterLoginRef.current || user?.role !== 'customer') return;
    const conversationId = startVendorConversation(product);
    chatAfterLoginRef.current = false;
    if (conversationId) navigate(`/account/messages/${encodeURIComponent(conversationId)}`);
  }, [navigate, product, startVendorConversation, user]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-8 sm:p-12">
          <h1 className="text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Product Not Found
          </h1>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            The product you are looking for may have been moved or is unavailable.
          </p>
          <Link
            to="/medicines"
            className="inline-flex items-center px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
          >
            Browse Medicines
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const currentImage = gallery[selectedImageIdx] || gallery[0] || FALLBACK_IMG;
  const customerReviews = account.orders.flatMap((order) => order.items
    .filter((item) => item.id === product.id && item.review && canReviewOrderItem(order, item))
    .map((item) => ({
      id: `${order.id}-${item.id}`,
      author: order.recipientName || account.profile.fullName || 'Verified customer',
      location: order.deliveryAddress?.split(',').at(-1)?.trim() || 'Nepal',
      rating: item.review.rating,
      date: item.review.date || 'Recently',
      comment: item.review.comment,
      reply: item.review.reply,
    })));
  const reviews = [...customerReviews, ...getProductReviews(product)];
  const relatedProducts = getRelatedProducts(product, 4);
  const isOutOfStock = product.inStock === false || product.stock === 0 || product.stockQuantity === 0;
  const { promoCodes: applicablePromoCodes } = getApplicableOffersForProduct(product);

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const handlePrevImage = () => {
    setSelectedImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNextImage = () => {
    setSelectedImageIdx((prev) => (prev + 1) % gallery.length);
  };

  const handleAddToCart = () => {
    const ok = addToCart(product, quantity);
    if (!ok) return;
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    navigate('/checkout', {
      state: {
        buyNowItem: {
          ...product,
          quantity,
        },
      },
    });
  };

  const handleChatWithVendor = () => {
    if (!user) {
      chatAfterLoginRef.current = true;
      openAuthModal('login');
      return;
    }
    if (user.role !== 'customer') {
      setChatNotice('Please sign in with a customer account to message this vendor.');
      return;
    }
    const conversationId = startVendorConversation(product);
    if (conversationId) navigate(`/account/messages/${encodeURIComponent(conversationId)}`);
  };

  return (
    <div className="bg-[var(--color-gray-50)] min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-5 sm:p-8">
          {/* ─── Top 2-Column Product Overview ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Main Image (with Daraz-style split zoom) + 4 Thumbnails */}
            <div className="lg:col-span-6 relative">
              <div
                className="relative w-full aspect-square max-h-[430px] rounded-2xl bg-gray-50/70 border border-gray-100 flex items-center justify-center p-6 overflow-hidden cursor-crosshair"
                onMouseEnter={() => setZoomActive(true)}
                onMouseLeave={() => setZoomActive(false)}
                onMouseMove={handleImageMouseMove}
              >
                {product.requiresPrescription && (
                  <span className="absolute left-3 top-3 z-20 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-[10px] font-black text-amber-900">
                    ℞ Rx Only
                  </span>
                )}
                <div className="flex h-full w-full items-center justify-center">
                  <img
                    src={currentImage}
                    alt={product.name}
                    style={{
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }}
                    className={`max-h-full max-w-full object-contain rounded-xl transition-transform duration-200 ${
                      zoomActive ? 'scale-150 lg:scale-100' : 'scale-100'
                    }`}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = FALLBACK_IMG;
                    }}
                  />
                </div>

                {/* Desktop Daraz-style lens box following cursor */}
                {zoomActive && (
                  <div
                    aria-hidden="true"
                    style={{
                      left: `clamp(0px, calc(${zoomPos.x}% - 64px), calc(100% - 128px))`,
                      top: `clamp(0px, calc(${zoomPos.y}% - 64px), calc(100% - 128px))`,
                    }}
                    className="hidden lg:block absolute w-32 h-32 rounded-lg border-2 border-[var(--color-primary)]/70 bg-blue-500/10 pointer-events-none shadow-xs"
                  />
                )}
              </div>

              {/* Thumbnail Strip with Prev/Next Arrows */}
              <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous product image"
                  className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] flex items-center justify-center text-gray-500 transition-colors cursor-pointer flex-shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
                  {gallery.map((imgUrl, idx) => {
                    const isSelected = idx === selectedImageIdx;
                    return (
                      <button
                        key={`${product.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-xl border-2 bg-gray-50 p-1.5 flex items-center justify-center overflow-hidden transition-all cursor-pointer flex-shrink-0 ${
                          isSelected
                            ? 'border-[var(--color-primary)] ring-2 ring-blue-100'
                            : 'border-gray-200 hover:border-gray-300 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} preview ${idx + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = FALLBACK_IMG;
                          }}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next product image"
                  className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] flex items-center justify-center text-gray-500 transition-colors cursor-pointer flex-shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              <section className="relative mt-4 overflow-hidden rounded-xl border border-slate-200 border-l-[5px] border-l-[#1A56DB] bg-white p-3 shadow-sm sm:p-3.5" aria-label="Product vendor">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-[#F3F7FF] text-[#1A56DB]">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M3 10.5 4.5 5h15L21 10.5M5 10.5V20h14v-9.5M9 20v-5h6v5M3 10.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M12 7.5v3" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1A56DB]">SOLD BY</p>
                    <p className="mt-0.5 truncate text-sm font-extrabold text-slate-900">{product.vendorName || 'Sanjeevani partner pharmacy'}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{product.vendorLocation ? `${product.vendorLocation}, Nepal` : 'Nepal'}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        <span className="text-amber-500" aria-hidden="true">★</span> 4.8 Rating
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">DDA Licensed</span>
                    </div>
                  </div>
                  <button type="button" onClick={handleChatWithVendor} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1A56DB] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A56DB]">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.8-3.1A7.5 7.5 0 1 1 20 11.5Z" />
                    </svg>
                    Chat Now
                  </button>
                </div>
              </section>
              {chatNotice && <p role="status" className="mt-2 text-[11px] text-amber-800">{chatNotice}</p>}
            </div>

            {/* Right Column: Breadcrumb, Title, Rating, Price, Quantity, Actions */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <nav className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-gray-500" aria-label="Breadcrumb">
                  <Link to="/" className="hover:text-[var(--color-primary)] transition-colors">
                    Home
                  </Link>
                  <span>›</span>
                  <Link to={product.parentPath} className="hover:text-[var(--color-primary)] transition-colors">
                    {product.parentLabel}
                  </Link>
                  <span>›</span>
                  <span className="text-gray-700 font-medium">{product.categoryLabel}</span>
                </nav>
                <div className="flex shrink-0 items-center gap-2">
                  <ShareLinkMenu url={`/product/${encodeURIComponent(product.id)}`} title={product.name} iconOnly className="h-10 w-10" />
                  <WishlistHeartButton product={product} className="h-10 w-10" />
                </div>
              </div>
              <div className="relative">
                {/* Desktop Daraz-style zoomed preview covering the info panel above Add to Cart / Buy Now */}
                {zoomActive && (
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: `url("${currentImage}")`,
                      backgroundSize: '240%',
                      backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                      backgroundRepeat: 'no-repeat',
                    }}
                    className="hidden lg:block absolute inset-0 z-30 rounded-2xl border border-gray-200 bg-white shadow-xl pointer-events-none"
                  />
                )}

              {/* Product Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-[var(--font-heading)] leading-tight">
                {product.name}
              </h1>

              {/* Brand & Pack Unit */}
              <p className="text-xs font-semibold text-gray-500 mt-1.5">
                {product.brand} · {product.unit}
              </p>

              {/* Star Rating */}
              <div className="flex items-center gap-2 mt-3">
                <span className="text-amber-500 text-base leading-none" aria-hidden="true">★</span>
                <span className="text-sm font-bold text-gray-900">{product.rating}</span>
                <span className="text-xs text-gray-500">
                  ({Number(product.reviewsCount || 0).toLocaleString()} reviews)
                </span>
              </div>

              {/* Short Summary */}
              <p className="text-sm text-gray-600 leading-relaxed mt-3">
                {product.summary}
              </p>

              {/* Price Row */}
              <div className="flex flex-wrap items-center gap-3 mt-5">
                <span className="text-2xl sm:text-3xl font-black text-gray-900 font-[var(--font-heading)]">
                  {formatPrice(product.price)}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <span className="text-base text-gray-400 line-through">
                    {formatPrice(product.mrp)}
                  </span>
                )}
                {product.discountPercent > 0 && (
                  <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    {product.discountPercent}% OFF
                  </span>
                )}
              </div>

              {/* Rewards and availability */}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {product.ePoints > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
                    <span aria-hidden="true">★</span>
                    Earn {product.ePoints} ePoints
                  </span>
                )}
                {isOutOfStock && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
                    Out of Stock
                  </span>
                )}
                {(product.prescriptionRequired ?? product.requiresPrescription) && (
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1 rounded-full">
                    <span>℞</span>
                    <span>Rx Required</span>
                  </span>
                )}
              </div>

              {/* Quantity Stepper */}
              <div className="mt-5">
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="inline-flex items-center border border-gray-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-[var(--color-primary)] font-bold transition-colors cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-gray-900 select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-[var(--color-primary)] font-bold transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              </div>

              {/* Primary & Secondary Action Buttons */}
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`w-full py-3.5 px-6 font-bold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${addedFeedback ? 'bg-[#1545B3] text-white' : 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  <span>{addedFeedback ? 'Added to Cart ✓' : 'Add to Cart'}</span>
                </button>
                {product.prescriptionRequired && <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">Add this medicine to your cart. A valid prescription must be submitted during checkout and reviewed by the supplying pharmacy before payment.</p>}
                <button type="button" onClick={handleBuyNow} className="w-full rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-bold text-gray-900 transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">Buy Now</button>
              </div>
            </div>
          </div>

          {/* ─── 3 Trust Feature Cards (Matching Reference Layout) ─── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[var(--color-primary)] flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.149-.504 1.149-1.125v-5.432c0-.396-.216-.764-.564-.95l-4.333-2.167a1.5 1.5 0 00-.67-.158H7.5M15.75 18.75h-6M2.25 14.25h18.75" />
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-gray-900">Free Delivery</p>
                <p className="text-[11px] text-gray-500">on orders above {formatPrice(1000)}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[var(--color-primary)] flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-gray-900">Genuine Products</p>
                <p className="text-[11px] text-gray-500">DDA Verified Quality</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[var(--color-primary)] flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-gray-900">Easy Returns</p>
                <p className="text-[11px] text-gray-500">Within 7 Days</p>
              </div>
            </div>
          </div>

          {/* ─── 3 Compact Promo Cards in One Row (After Trust Cards) ─── */}
          {applicablePromoCodes.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Available Promo Codes
                </h2>
                <Link to="/offers" className="text-xs font-bold text-[#1A56DB] hover:underline">
                  View all offers →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {applicablePromoCodes.slice(0, 3).map((promo) => (
                  <article
                    key={promo.id}
                    className="relative flex min-h-[86px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs transition hover:border-blue-200 hover:shadow-xs"
                  >
                    <div className="relative flex w-16 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[#1A56DB] to-[#123D94] px-1.5 text-center text-white">
                      <span aria-hidden="true" className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white" />
                      <span className="font-[var(--font-heading)] text-sm font-black leading-none">{promo.stubValue}</span>
                      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-100">{promo.stubSub}</span>
                    </div>
                    <div className="relative flex items-center" aria-hidden="true">
                      <div className="h-full border-l border-dashed border-slate-200" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5">
                      <div>
                        <p className="truncate text-xs font-extrabold text-slate-900">{promo.title}</p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                          Min {formatPrice(promo.minPurchase)} · Exp {formatValidDate(promo.validUntil)}
                        </p>
                      </div>
                      <div className="mt-2 flex min-w-0 items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-slate-500">Promo code</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center border-l border-dashed border-slate-200 bg-slate-50/50">
                      <PromoCodeBarcode code={promo.code} compact />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ─── Bottom 4-Tab Section: Description | Usage Instructions | Side Effects | Reviews ─── */}
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-1 border-b border-gray-200" role="tablist">
              {DETAIL_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl border transition-colors cursor-pointer -mb-px ${
                      isActive
                        ? 'bg-white text-[var(--color-primary)] border-gray-200 border-b-white'
                        : 'bg-transparent text-gray-500 border-transparent hover:text-gray-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="border border-t-0 border-gray-200 rounded-b-2xl rounded-tr-2xl p-5 sm:p-6 bg-white">
              {activeTab === 'description' && (
                <div className="space-y-3 text-sm text-gray-700 leading-relaxed">
                  <p>{product.descriptionText}</p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-gray-500">
                    <span><strong className="text-gray-800">Brand:</strong> {product.brand}</span>
                    <span><strong className="text-gray-800">Pack Size:</strong> {product.unit}</span>
                    <span><strong className="text-gray-800">Category:</strong> {product.categoryLabel}</span>
                  </div>
                </div>
              )}

              {activeTab === 'usage' && (
                <p className="text-sm text-gray-700 leading-relaxed">
                  {product.usageText}
                </p>
              )}

              {activeTab === 'sideEffects' && (
                <p className="text-sm text-gray-700 leading-relaxed">
                  {product.sideEffectsText}
                </p>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="pb-4 border-b border-gray-100 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-gray-900">
                            {rev.author}
                          </span>
                          <span className="text-[11px] text-gray-400">· {rev.location}</span>
                        </div>
                        <span className="text-[11px] text-gray-400">{rev.date}</span>
                      </div>
                      <div className="text-amber-500 text-xs mt-1" aria-label={`${rev.rating} out of 5 stars`}>
                        {'★'.repeat(rev.rating)}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
                        {rev.comment}
                      </p>
                      {rev.reply && (
                        <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs leading-relaxed text-blue-900">
                          <span className="font-bold">Vendor reply:</span> {rev.reply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ProductQuestionsSection product={product} />

      {/* ─── Similar Products Section ─── */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-2" aria-label="Similar Products">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-[var(--font-heading)]">
                Similar Products
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Related healthcare essentials from verified Sanjeevani partners
              </p>
            </div>
            <Link
              to={product.parentPath}
              className="text-xs sm:text-sm font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} className="!w-full h-full" />
            ))}
          </div>
        </section>
      )}

      {/* ─── Health Articles & Guides (exact landing page section before Footer) ─── */}
      <HealthArticles />
    </div>
  );
}
