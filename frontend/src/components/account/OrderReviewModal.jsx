import { useEffect, useState } from 'react';

export default function OrderReviewModal({ order, initialItemId, onClose, onSubmit }) {
  const firstItem = order.items?.find((item) => item.id === initialItemId) || order.items?.[0];
  const [itemId, setItemId] = useState(firstItem?.id || '');
  const [rating, setRating] = useState(firstItem?.review?.rating || 5);
  const [comment, setComment] = useState(firstItem?.review?.comment || '');
  const [error, setError] = useState('');
  const selectedItem = order.items?.find((item) => item.id === itemId) || firstItem;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleItemChange = (nextId) => {
    const nextItem = order.items?.find((item) => item.id === nextId);
    setItemId(nextId);
    setRating(nextItem?.review?.rating || 5);
    setComment(nextItem?.review?.comment || '');
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedItem) return;
    if (!comment.trim()) {
      setError('Please write a short review before submitting.');
      return;
    }
    onSubmit(order.id, selectedItem.id, rating, comment.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 bg-[var(--color-primary)] px-5 py-3 text-white">
          <div>
            <h2 id="review-modal-title" className="font-[var(--font-heading)] text-sm font-extrabold">Write a Review</h2>
            <p className="text-[10px] text-blue-100">Order #{order.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review form"
            className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {order.items?.length > 1 && (
            <label className="block text-xs font-bold text-gray-700">
              Choose product
              <select
                value={itemId}
                onChange={(event) => handleItemChange(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none focus:border-[var(--color-primary)]"
              >
                {order.items.map((item, index) => (
                  <option key={item.id} value={item.id}>
                    Item {index + 1}: {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {selectedItem && (
            <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-[#F6F9FF] p-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-blue-50 bg-white p-1">
                <img src={selectedItem.image} alt="" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-xs font-bold leading-5 text-gray-800">{selectedItem.name}</p>
                <p className="mt-0.5 text-[10px] text-gray-500">Qty {selectedItem.qty} · {selectedItem.id}</p>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-gray-700">Your rating</p>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  aria-pressed={rating >= star}
                  className="rounded-md p-0.5 transition-transform hover:scale-110"
                >
                  <svg
                    className={`h-6 w-6 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-300'}`}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
                  </svg>
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-gray-600">{rating} / 5</span>
            </div>
          </div>

          <label className="block text-xs font-bold text-gray-700">
            Your review
            <textarea
              rows="3"
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                if (error) setError('');
              }}
              placeholder="Share your experience with this product..."
              className="mt-1.5 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-600 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--color-primary-600)]"
            >
              Submit Review
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}