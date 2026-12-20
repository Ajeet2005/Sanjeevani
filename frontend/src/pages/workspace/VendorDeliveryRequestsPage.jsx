import { useMemo, useState } from 'react';
import { useAuth } from '../../context/authStore.js';
import { findDemoVendor } from '../../data/prescriptionVendors.js';
import { useProductEngagement } from '../../context/productEngagementStore.js';

const FILTERS = ['All requests', 'Requested', 'Approved', 'Declined'];

export default function VendorDeliveryRequestsPage() {
  const { user } = useAuth();
  const vendor = findDemoVendor(user?.identifier);
  const { deliveryRequests, reviewDeliverySchedule } = useProductEngagement();
  const [filter, setFilter] = useState('All requests');
  const [reasons, setReasons] = useState({});
  const [feedback, setFeedback] = useState('');
  const requests = useMemo(() => deliveryRequests
    .filter((request) => request.vendorId === vendor?.id)
    .filter((request) => filter === 'All requests' || request.status === filter), [deliveryRequests, filter, vendor?.id]);

  const review = (request, status) => {
    const result = reviewDeliverySchedule(request.id, status, reasons[request.id] || '');
    setFeedback(result.ok ? `Delivery request for ${request.orderId} ${status.toLowerCase()}.` : result.error);
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1A56DB]">Order operations</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-2xl font-extrabold text-slate-900 dark:text-white">Delivery schedule requests</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Review customer date and time preferences before dispatch. Decisions appear on the customer's order details; no notifications are sent in this demo.</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{deliveryRequests.filter((request) => request.vendorId === vendor?.id && request.status === 'Requested').length} requests need review</p>
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Show
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white">
            {FILTERS.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>

      {feedback && <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">{feedback}</p>}
      {!vendor && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">This vendor account is not mapped to a demo store.</p>}

      {requests.length ? requests.map((request) => (
        <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900 dark:text-white">Order #{request.orderId}</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{request.customerName} requests {request.requestedDate} · {request.timeSlot}</p>
              <p className="mt-1 text-[10px] text-slate-400">Submitted {new Date(request.createdAt).toLocaleString('en-NP')}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${request.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : request.status === 'Declined' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>{request.status}</span>
          </div>
          {request.status === 'Requested' ? (
            <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
              <label className="flex-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">Decline reason, if needed
                <input value={reasons[request.id] || ''} onChange={(event) => setReasons((current) => ({ ...current, [request.id]: event.target.value }))} maxLength={300} placeholder="Required when declining" className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => review(request, 'Declined')} className="min-h-10 rounded-lg border border-rose-200 px-4 text-xs font-bold text-rose-700 hover:bg-rose-50">Decline</button>
                <button type="button" onClick={() => review(request, 'Approved')} className="min-h-10 rounded-lg bg-[#1A56DB] px-4 text-xs font-bold text-white hover:bg-blue-700">Approve schedule</button>
              </div>
            </div>
          ) : request.reason && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">Vendor note: {request.reason}</p>}
        </article>
      )) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900 dark:text-white">No delivery schedule requests</h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Requests from customers for your store will appear here.</p>
        </section>
      )}
    </div>
  );
}