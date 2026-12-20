import { useMemo, useState } from 'react';
import { useCommerce } from '../../context/commerceStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { RETURN_STATUS_TRANSITIONS } from '../../utils/commerceRules.js';

const STATUS_OPTIONS = ['All statuses', ...Object.keys(RETURN_STATUS_TRANSITIONS)];
const REFERENCE_TIME = Date.now();

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-NP', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ReturnsManagementPage({ workspaceRole }) {
  const { formatPrice } = useCurrency();
  const { returnRequests, vendorId, returnWindowDays, setReturnWindowDays, updateReturnRequest } = useCommerce();
  const isAdmin = workspaceRole === 'admin';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [queueFilter, setQueueFilter] = useState('All requests');
  const [vendorFilter, setVendorFilter] = useState('All vendors');
  const [dateFilter, setDateFilter] = useState('all');
  const [notes, setNotes] = useState({});
  const [windowDraft, setWindowDraft] = useState(String(returnWindowDays));
  const [feedback, setFeedback] = useState('');
  const scopedRequests = returnRequests.filter((request) => isAdmin || request.vendorId === vendorId);
  const visibleRequests = useMemo(() => scopedRequests.filter((request) => {
    const text = `${request.id} ${request.orderId} ${request.itemName} ${request.customerName} ${request.vendorName}`.toLowerCase();
    const ageDays = (REFERENCE_TIME - new Date(request.createdAt).getTime()) / 86400000;
    return (!query.trim() || text.includes(query.trim().toLowerCase()))
      && (statusFilter === 'All statuses' || request.status === statusFilter)
      && (!isAdmin || vendorFilter === 'All vendors' || request.vendorId === vendorFilter)
      && (dateFilter === 'all' || (Number.isFinite(ageDays) && ageDays <= Number(dateFilter)))
      && (queueFilter !== 'Escalated' || request.escalated);
  }), [scopedRequests, query, statusFilter, queueFilter, vendorFilter, dateFilter, isAdmin]);
  const exposure = scopedRequests.filter((request) => !['Rejected', 'Closed', 'Refunded'].includes(request.status))
    .reduce((sum, request) => sum + Number(request.refundAmount || 0), 0);

  const handleTransition = (request, nextStatus) => {
    const result = updateReturnRequest(request.id, nextStatus, notes[request.id] || '');
    setFeedback(result.ok ? `${request.id} updated to ${nextStatus}.` : result.error);
  };
  const saveReturnWindow = (event) => {
    event.preventDefault();
    const result = setReturnWindowDays(windowDraft);
    setFeedback(result.ok ? `Return window updated to ${windowDraft} days.` : result.error);
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-[#0C2D7F] px-5 py-5 text-white sm:px-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">{isAdmin ? 'Platform operations' : 'Order operations'}</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">Return & refund requests</h1>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-blue-100">{isAdmin ? 'Review escalations and monitor requests across vendors. Refund actions here only update the local demo record.' : 'Review requests for your store’s products, record a decision, and update return or refund progress.'}</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Requests', scopedRequests.length],
          ['Needs review', scopedRequests.filter((request) => ['Requested', 'Under Review'].includes(request.status)).length],
          ['Refund exposure', formatPrice(exposure)],
        ].map(([label, value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[11px] font-semibold text-slate-500">{label}</p><p className="mt-1.5 font-[var(--font-heading)] text-xl font-extrabold text-slate-900">{value}</p></article>)}
      </div>

      {isAdmin && <form onSubmit={saveReturnWindow} className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-5">
        <div><h2 className="text-xs font-extrabold text-slate-900">Return eligibility policy</h2><p className="mt-1 text-[10px] text-slate-500">Set the configurable post-delivery request window (1–60 days).</p></div>
        <div className="flex items-end gap-2"><label className="text-[10px] font-bold text-slate-700">Days
          <input type="number" min="1" max="60" step="1" value={windowDraft} onChange={(event) => setWindowDraft(event.target.value)} className="mt-1 block min-h-9 w-20 rounded-lg border border-slate-200 px-2 text-xs" />
        </label><button type="submit" className="min-h-9 rounded-lg bg-[#1A56DB] px-3 text-[10px] font-bold text-white hover:bg-blue-700">Save policy</button></div>
      </form>}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className={`grid gap-3 ${isAdmin ? 'md:grid-cols-2 xl:grid-cols-5' : 'md:grid-cols-[minmax(0,1fr)_190px]'}`}>
          <label className="sr-only" htmlFor="return-search">Search return requests</label>
          <input id="return-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customer, product, or order" className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs" />
          <label className="sr-only" htmlFor="return-status-filter">Filter by status</label>
          <select id="return-status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs">{STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}</select>
          {isAdmin && <><label className="sr-only" htmlFor="return-vendor-filter">Filter vendor</label><select id="return-vendor-filter" value={vendorFilter} onChange={(event) => setVendorFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All vendors</option>{[...new Map(scopedRequests.map((request) => [request.vendorId, request.vendorName])).entries()].map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select><label className="sr-only" htmlFor="return-date-filter">Filter request date</label><select id="return-date-filter" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option value="all">All dates</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></>}
          {isAdmin && <label className="sr-only" htmlFor="return-queue-filter">Filter escalations</label>}
          {isAdmin && <select id="return-queue-filter" value={queueFilter} onChange={(event) => setQueueFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All requests</option><option>Escalated</option></select>}
        </div>
        {feedback && <p role="status" className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">{feedback}</p>}
        <div className="mt-4 space-y-3">
          {visibleRequests.length ? visibleRequests.map((request) => {
            const availableTransitions = isAdmin && request.status === 'Rejected' && request.escalated
              ? ['Under Review']
              : RETURN_STATUS_TRANSITIONS[request.status] || [];
            const actions = availableTransitions.filter((status) => status !== 'Rejected' || Boolean(notes[request.id]?.trim()));
            return (
              <article key={request.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{request.id} · {request.orderId} · {request.paymentReference}</p><h2 className="mt-1 text-sm font-extrabold text-slate-900">{request.itemName} <span className="font-semibold text-slate-500">× {request.quantity}</span></h2><p className="mt-1 text-xs text-slate-600">{request.reason} · {formatPrice(request.refundAmount)}</p></div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1A56DB]">{request.status}</span>
                </div>
                <div className="mt-3 grid gap-2 text-[11px] text-slate-600 sm:grid-cols-2">
                  <p><strong className="text-slate-800">Customer:</strong> {request.customerName} ({request.customerId})</p>
                  <p><strong className="text-slate-800">Vendor:</strong> {request.vendorName}</p>
                  <p><strong className="text-slate-800">Submitted:</strong> {formatDate(request.createdAt)}</p>
                  <p><strong className="text-slate-800">Escalation:</strong> {request.escalated ? 'Flagged for Admin review' : 'Not escalated'}</p>
                </div>
                {request.explanation && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700">{request.explanation}</p>}
                {request.evidence?.length > 0 && <div className="mt-3 flex flex-wrap gap-2" aria-label="Customer evidence">{request.evidence.map((file) => file.dataUrl ? <a key={file.name} href={file.dataUrl} target="_blank" rel="noreferrer" className="block"><img src={file.dataUrl} alt={`Customer evidence: ${file.name}`} className="h-16 w-16 rounded-lg border border-slate-200 object-cover" /><span className="sr-only">Open {file.name}</span></a> : <span key={file.name} className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{file.name}</span>)}</div>}
                {request.decisionRemark && <p className="mt-3 text-xs text-amber-800">Decision note: {request.decisionRemark}</p>}
                {actions.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <label className="block text-[10px] font-bold text-slate-600">Decision / progress note
                      <textarea rows={2} maxLength={500} value={notes[request.id] || ''} onChange={(event) => setNotes((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="A reason is required when rejecting." className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal" />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">{actions.map((status) => <button key={status} type="button" onClick={() => handleTransition(request, status)} disabled={status === 'Rejected' && !notes[request.id]?.trim()} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${status === 'Rejected' ? 'border border-rose-200 text-rose-700 hover:bg-rose-50' : 'bg-[#1A56DB] text-white hover:bg-blue-700'}`}>{status}</button>)}</div>
                  </div>
                )}
                <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3" aria-label="Request history">{request.history?.map((entry, index) => <li key={`${entry.status}-${entry.at}-${index}`} className="text-[9px] text-slate-500">{entry.status} · {entry.actor} · {formatDate(entry.at)}</li>)}</ol>
              </article>
            );
          }) : <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-xs text-slate-500">{scopedRequests.length ? 'No requests match these filters.' : 'No return requests are available in this demo workspace yet.'}</div>}
        </div>
      </section>
    </div>
  );
}