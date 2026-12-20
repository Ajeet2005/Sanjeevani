import { useMemo, useRef, useState } from 'react';
import { useAuth } from '../../context/authStore.js';
import { useProductEngagement } from '../../context/productEngagementStore.js';
import { canAskProductQuestion } from '../../utils/engagementStore.js';

function formatQuestionDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-NP', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ProductQuestionsSection({ product }) {
  const { user, openAuthModal } = useAuth();
  const { productQuestions, submitProductQuestion } = useProductEngagement();
  const [questionText, setQuestionText] = useState('');
  const [feedback, setFeedback] = useState('');
  const questionInputRef = useRef(null);
  const questions = useMemo(() => productQuestions
    .filter((entry) => entry.productId === product.id)
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)), [productQuestions, product.id]);
  const isAuthenticated = canAskProductQuestion(user);

  const submitQuestion = (event) => {
    event.preventDefault();
    const result = submitProductQuestion(product, questionText);
    setFeedback(result.ok ? 'Your question was sent to the product vendor.' : result.error);
    if (result.ok) setQuestionText('');
  };

  return (
    <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="product-questions-heading">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
          <h2 id="product-questions-heading" className="font-[var(--font-heading)] text-base font-extrabold text-slate-900">
            Questions about this product ({questions.length})
          </h2>
          <p className="mt-1 text-xs text-slate-500">Ask the supplying vendor about availability, packaging, listed specifications, or delivery.</p>
        </header>

        <div className="p-5 sm:p-6">
          {isAuthenticated ? (
            <form onSubmit={submitQuestion} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor={`question-${product.id}`} className="sr-only">Ask a product question</label>
              <input
                ref={questionInputRef}
                id={`question-${product.id}`}
                value={questionText}
                onChange={(event) => setQuestionText(event.target.value)}
                maxLength={500}
                minLength={5}
                required
                placeholder="Enter your question about this product"
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100"
              />
              <button type="submit" className="min-h-11 rounded-lg bg-[#1A56DB] px-5 text-xs font-extrabold text-white transition hover:bg-blue-700">Ask question</button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
              <p className="flex items-center gap-2 text-xs text-slate-700">
                <svg className="h-4 w-4 shrink-0 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <rect x="5" y="10" width="14" height="11" rx="2" strokeWidth="1.7" />
                  <path strokeLinecap="round" strokeWidth="1.7" d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
                </svg>
                <span>Please sign in to ask a question.</span>
              </p>
              <button type="button" onClick={() => openAuthModal('login', () => questionInputRef.current?.focus())} className="rounded-lg bg-[#1A56DB] px-4 py-2 text-[11px] font-bold text-white hover:bg-blue-700">Sign In to Ask</button>
            </div>
          )}

          {feedback && <p role="status" className="mt-3 text-xs font-semibold text-slate-600">{feedback}</p>}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-800">Product questions and vendor answers</h3>
            {questions.length ? (
              <div className="mt-2 divide-y divide-slate-100">
                {questions.map((entry) => (
                  <article key={entry.id} className="grid gap-3 py-4 sm:grid-cols-[24px_minmax(0,1fr)]">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[#1A56DB] text-[10px] font-black text-white" aria-hidden="true">Q</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-5 text-slate-900">{entry.question}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{entry.customerName} · {formatQuestionDate(entry.createdAt)}</p>
                      {entry.answer ? (
                        <div className="mt-3 grid gap-2 sm:grid-cols-[24px_minmax(0,1fr)]">
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-500 text-[10px] font-black text-white" aria-hidden="true">A</span>
                          <div>
                            <p className="text-sm leading-5 text-slate-800">{entry.answer}</p>
                            <p className="mt-1 text-[10px] text-slate-500">{entry.vendorName} · Vendor answer</p>
                          </div>
                        </div>
                      ) : <p className="mt-2 text-[10px] font-semibold text-amber-700">Awaiting an answer from {entry.vendorName}.</p>}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">No questions yet. Ask the supplying vendor about this product.</p>
            )}
          </div>

          <p className="mt-3 text-[10px] leading-4 text-slate-400">Product Q&amp;A is for listing and order details. Do not share personal health information.</p>
        </div>
      </div>
    </section>
  );
}