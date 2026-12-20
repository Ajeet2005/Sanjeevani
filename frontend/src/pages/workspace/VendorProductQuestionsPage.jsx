import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { findDemoVendor } from '../../data/prescriptionVendors.js';
import { useProductEngagement } from '../../context/productEngagementStore.js';

export default function VendorProductQuestionsPage() {
  const { user } = useAuth();
  const vendor = findDemoVendor(user?.identifier);
  const { productQuestions, answerProductQuestion } = useProductEngagement();
  const [drafts, setDrafts] = useState({});
  const [feedback, setFeedback] = useState('');
  const questions = useMemo(() => productQuestions.filter((question) => question.vendorId === vendor?.id), [productQuestions, vendor?.id]);
  const pendingCount = questions.filter((question) => question.status === 'Awaiting answer').length;

  const submitAnswer = (event, question) => {
    event.preventDefault();
    const result = answerProductQuestion(question.id, drafts[question.id]);
    setFeedback(result.ok ? `Your answer for ${question.productName} is now visible to shoppers.` : result.error);
    if (result.ok) setDrafts((current) => ({ ...current, [question.id]: '' }));
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-[#0C2D7F] p-5 text-white sm:p-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Customer engagement</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold">Product Q&amp;A</h1>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-blue-100">Answer questions about your products’ listed details, packaging, availability, and delivery. Keep replies focused on store and listing information.</p>
        <p className="mt-3 text-xs font-bold">{pendingCount} awaiting response · {questions.length} total</p>
      </header>

      {feedback && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">{feedback}</p>}
      {!vendor && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">This vendor account is not mapped to a demo store.</p>}

      {questions.length ? (
        <section className="space-y-3" aria-label="Product questions for this store">
          {questions.map((question) => (
            <article key={question.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/product/${encodeURIComponent(question.productId)}`} className="text-[10px] font-bold uppercase tracking-wider text-[#1A56DB] hover:underline">{question.productName}</Link>
                  <p className="mt-2 text-sm font-semibold leading-5 text-slate-900">{question.question}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{question.customerName} · {new Date(question.createdAt).toLocaleString('en-NP')}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${question.status === 'Answered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{question.status}</span>
              </div>
              {question.answer ? (
                <div className="mt-4 rounded-xl bg-blue-50 px-3 py-3 text-xs leading-5 text-blue-950"><span className="font-bold">Your answer:</span> {question.answer}</div>
              ) : (
                <form onSubmit={(event) => submitAnswer(event, question)} className="mt-4 space-y-2">
                  <label htmlFor={`answer-${question.id}`} className="text-[11px] font-bold text-slate-700">Write a product-information response</label>
                  <textarea id={`answer-${question.id}`} value={drafts[question.id] || ''} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: event.target.value }))} rows={3} maxLength={1000} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 outline-none focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100" placeholder="Answer using details from the product listing or your store." />
                  <div className="flex justify-end"><button type="submit" className="rounded-lg bg-[#1A56DB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Post answer</button></div>
                </form>
              )}
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900">No product questions yet</h2>
          <p className="mt-2 text-xs text-slate-500">Questions about products from your store will appear here.</p>
        </section>
      )}
      <p className="text-[10px] text-slate-500">Demo questions and responses are saved in this browser and are visible to shoppers on the product page.</p>
    </div>
  );
}