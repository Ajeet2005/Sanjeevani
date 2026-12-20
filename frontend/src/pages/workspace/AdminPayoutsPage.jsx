import { useMemo, useState } from 'react';
import { useCommerce } from '../../context/commerceStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { DEMO_VENDOR_DIRECTORY } from '../../data/prescriptionVendors.js';

const REFERENCE_TIME = Date.now();

const PAYOUT_TRANSITIONS = {
  Requested: ['Under Review', 'Approved', 'Rejected'],
  'Under Review': ['Approved', 'Rejected'],
  Approved: ['Processing', 'Rejected'],
  Processing: ['Completed'],
  Rejected: [],
  Completed: [],
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-NP', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function AdminPayoutsPage() {
  const { formatPrice } = useCurrency();
  const { payoutRequests, commissionRate, setCommissionRate, reviewPayoutRequest, getVendorEarnings } = useCommerce();
  const [rateDraft, setRateDraft] = useState(String(commissionRate));
  const [vendorFilter, setVendorFilter] = useState('All vendors');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [dateFilter, setDateFilter] = useState('all');
  const [minimum, setMinimum] = useState('');
  const [maximum, setMaximum] = useState('');
  const [notes, setNotes] = useState({});
  const [feedback, setFeedback] = useState('');

  const visibleRequests = useMemo(() => payoutRequests.filter((request) => {
    const amount = Number(request.amount || 0);
    const minAmount = minimum === '' ? 0 : Number(minimum);
    const maxAmount = maximum === '' ? Infinity : Number(maximum);
    const ageDays = (REFERENCE_TIME - new Date(request.createdAt).getTime()) / 86400000;
    return (vendorFilter === 'All vendors' || request.vendorId === vendorFilter)
      && (statusFilter === 'All statuses' || request.status === statusFilter)
      && amount >= minAmount && amount <= maxAmount
      && (dateFilter === 'all' || (Number.isFinite(ageDays) && ageDays <= Number(dateFilter)));
  }).sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)), [payoutRequests, vendorFilter, statusFilter, dateFilter, minimum, maximum]);

  const totalRequested = payoutRequests.filter((request) => !['Rejected', 'Completed'].includes(request.status)).reduce((sum, request) => sum + Number(request.amount || 0), 0);
  const totalPaid = payoutRequests.filter((request) => request.status === 'Completed').reduce((sum, request) => sum + Number(request.amount || 0), 0);
  const pendingCount = payoutRequests.filter((request) => ['Requested', 'Under Review'].includes(request.status)).length;
  const handleRateSubmit = (event) => {
    event.preventDefault();
    const result = setCommissionRate(rateDraft);
    setFeedback(result.ok ? `Commission rate updated to ${rateDraft}%. New orders will snapshot this rate.` : result.error);
  };
  const handleReview = (request, status) => {
    const result = reviewPayoutRequest(request.id, status, notes[request.id] || '');
    setFeedback(result.ok ? `${request.id} updated to ${status}.` : result.error);
  };

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-[#0C2D7F] px-5 py-5 text-white sm:px-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Platform settlements</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">Vendor payout management</h1>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-blue-100">Review vendor requests, set a demo commission rate, and record simulated settlement status. No real transfers or banking details are collected.</p>
      </header>

      {feedback && <p role="status" className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">{feedback}</p>}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Payout requests', payoutRequests.length],
          ['Awaiting review', pendingCount],
          ['Completed settlements', formatPrice(totalPaid)],
        ].map(([label, value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold text-slate-500">{label}</p><p className="mt-1.5 font-[var(--font-heading)] text-xl font-extrabold text-slate-900">{value}</p><p className="mt-1 text-[10px] text-slate-500">Open request value: {label === 'Payout requests' ? formatPrice(totalRequested) : 'Recorded in demo ledger'}</p></article>)}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Commission configuration</h2>
          <p className="mt-1 text-[11px] leading-5 text-slate-500">Set a rate from 0% to 30%. Each new purchase stores the rate that applied when it was created; existing settled rows keep their historical rate.</p>
          <form onSubmit={handleRateSubmit} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-xs font-bold text-slate-700">Commission rate (%)
              <input type="number" min="0" max="30" step="0.1" required value={rateDraft} onChange={(event) => setRateDraft(event.target.value)} className="mt-1.5 min-h-10 w-36 rounded-lg border border-slate-200 px-3 text-xs" />
            </label>
            <button type="submit" className="min-h-10 rounded-xl bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">Save rate</button>
          </form>
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-600">Current rate: <strong>{commissionRate}%</strong> · Simulated, browser-persisted configuration</p>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5"><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Vendor financial summaries</h2><p className="mt-1 text-[10px] text-slate-500">Delivered product revenue, refund deductions, and available balance after reserved payouts.</p></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Vendor</th><th className="px-4 py-3">Gross revenue</th><th className="px-4 py-3">Commission</th><th className="px-4 py-3">Refunds</th><th className="px-4 py-3">Available</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{DEMO_VENDOR_DIRECTORY.map((vendor) => {
              const earnings = getVendorEarnings(vendor.id);
              return <tr key={vendor.id}><td className="px-4 py-3 font-semibold text-slate-800">{vendor.name}</td><td className="px-4 py-3">{formatPrice(earnings.grossRevenue)}</td><td className="px-4 py-3">{formatPrice(earnings.commission)}</td><td className="px-4 py-3">{formatPrice(earnings.refundDeductions)}</td><td className="px-4 py-3 font-bold text-[#1A56DB]">{formatPrice(earnings.availableBalance)}</td></tr>;
            })}</tbody>
          </table></div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Payout request queue</h2><p className="mt-1 text-[10px] text-slate-500">Approving requests does not transfer funds. Mark a request Completed only after simulated processing.</p></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <label className="sr-only" htmlFor="payout-vendor-filter">Filter vendor</label><select id="payout-vendor-filter" value={vendorFilter} onChange={(event) => setVendorFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All vendors</option>{DEMO_VENDOR_DIRECTORY.map((vendor) => <option key={vendor.id} value={vendor.id}>{vendor.name}</option>)}</select>
          <label className="sr-only" htmlFor="payout-status-filter">Filter payout status</label><select id="payout-status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option>All statuses</option>{Object.keys(PAYOUT_TRANSITIONS).map((status) => <option key={status}>{status}</option>)}</select>
          <label className="sr-only" htmlFor="payout-minimum">Minimum amount</label><input id="payout-minimum" type="number" min="0" value={minimum} onChange={(event) => setMinimum(event.target.value)} placeholder="Min Rs." className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs" />
          <label className="sr-only" htmlFor="payout-maximum">Maximum amount</label><input id="payout-maximum" type="number" min="0" value={maximum} onChange={(event) => setMaximum(event.target.value)} placeholder="Max Rs." className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs" />
          <label className="sr-only" htmlFor="payout-date-filter">Filter payout date</label><select id="payout-date-filter" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"><option value="all">All dates</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>
        </div>
        <div className="mt-4 space-y-3">
          {visibleRequests.length ? visibleRequests.map((request) => {
            const actions = PAYOUT_TRANSITIONS[request.status] || [];
            return <article key={request.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{request.id} · {request.vendorId}</p><h3 className="mt-1 text-sm font-extrabold text-slate-900">{request.vendorName} · {formatPrice(request.amount)}</h3><p className="mt-1 text-[10px] text-slate-500">{request.method}{request.destinationLabel ? ` · ${request.destinationLabel}` : ''} · Requested {formatDate(request.createdAt)}</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1A56DB]">{request.status}</span></div>
              {request.reason && <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">Rejection reason: {request.reason}</p>}
              {actions.length > 0 && <div className="mt-3 border-t border-slate-100 pt-3"><label className="block text-[10px] font-bold text-slate-600">Review note
                <textarea rows={2} maxLength={500} value={notes[request.id] || ''} onChange={(event) => setNotes((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="A reason is required to reject." className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal" />
              </label><div className="mt-2 flex flex-wrap gap-2">{actions.map((status) => <button key={status} type="button" onClick={() => handleReview(request, status)} disabled={status === 'Rejected' && !notes[request.id]?.trim()} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${status === 'Rejected' ? 'border border-rose-200 text-rose-700 hover:bg-rose-50' : 'bg-[#1A56DB] text-white hover:bg-blue-700'}`}>{status}</button>)}</div></div>}
              <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3">{request.history?.map((entry, index) => <li key={`${entry.status}-${entry.at}-${index}`} className="text-[9px] text-slate-500">{entry.status} · {entry.actor} · {formatDate(entry.at)}</li>)}</ol>
            </article>;
          }) : <div className="rounded-xl border border-dashed border-slate-300 px-4 py-9 text-center text-xs text-slate-500">No payout requests match these filters.</div>}
        </div>
      </section>
    </div>
  );
}