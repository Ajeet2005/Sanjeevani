import { useMemo, useState } from 'react';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { usePrescriptions } from '../../context/prescriptionStore.js';
import { getDemoVendor } from '../../data/prescriptionVendors.js';

const STATUS_FILTERS = ['All statuses', 'Pending Verification', 'Under Review', 'Approved', 'Rejected', 'Re-upload Requested'];

function statusStyle(status) {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700';
  if (status === 'Rejected') return 'bg-rose-50 text-rose-700';
  if (status === 'Under Review' || status === 'Pending Verification' || status === 'Re-upload Requested') return 'bg-amber-50 text-amber-800';
  return 'bg-slate-100 text-slate-600';
}

export default function PrescriptionVerificationPage() {
  const { user } = useAuth();
  const vendor = getDemoVendor(user?.identifier);
  const { updateOrder } = useAccount();
  const { prescriptions, documentSessions, reviewPrescription } = usePrescriptions();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState('');
  const [remarks, setRemarks] = useState('');
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [notice, setNotice] = useState('');
  const records = prescriptions.filter((record) => record.vendorId === vendor.id);

  const filtered = useMemo(() => {
    const words = query.trim().toLowerCase();
    return [...records].filter((record) => {
      const matchesQuery = !words || [record.id, record.orderId, record.customerName, record.productName].join(' ').toLowerCase().includes(words);
      const matchesStatus = statusFilter === 'All statuses' || record.status === statusFilter;
      const matchesDate = !dateFilter || record.submittedAt.slice(0, 10) === dateFilter;
      return matchesQuery && matchesStatus && matchesDate;
    }).sort((a, b) => sortOrder === 'oldest' ? Date.parse(a.submittedAt) - Date.parse(b.submittedAt) : Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
  }, [records, query, statusFilter, dateFilter, sortOrder]);
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRecords = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const counts = STATUS_FILTERS.slice(1).map((status) => [status, records.filter((record) => record.status === status).length]);

  const openRecord = (record) => { setSelected(record); setDecision(''); setRemarks(record.remarks || ''); setConfirmApprove(false); setZoom(1); setRotation(0); setNotice(''); };
  const startReview = () => {
    if (!selected || selected.status !== 'Pending Verification') return;
    reviewPrescription(selected.id, 'Under Review', { reviewer: user?.name || user?.identifier || vendor.name, remarks: 'Review opened by authorised pharmacy staff.' });
    setSelected((current) => ({ ...current, status: 'Under Review', reviewerId: user?.name || vendor.name }));
  };

  const saveDecision = (status) => {
    if (!selected || (status !== 'Approved' && !remarks.trim())) return;
    const reviewer = user?.name || user?.identifier || vendor.name;
    const finalRemarks = remarks.trim() || 'Approved by authorised pharmacy staff.';
    reviewPrescription(selected.id, status, { reviewer, remarks: finalRemarks });
    if (status === 'Approved') {
      const groupTasks = prescriptions.filter((record) => record.orderGroupId === selected.orderGroupId);
      const resolved = groupTasks.every((record) => record.id === selected.id || ['Approved', 'Item Removed'].includes(record.status));
      if (resolved) {
        updateOrder(selected.orderId, { status: 'Awaiting Payment', paymentStatus: 'Awaiting Payment', prescriptionStatus: 'Approved', prescriptionApprovedAt: new Date().toISOString() });
      }
      setNotice(resolved ? 'Prescription approved. The order payment is now available to the customer.' : 'Prescription approved. Payment stays locked until all medicines in this vendor group are approved or removed.');
    } else {
      setNotice(status === 'Rejected' ? 'Prescription rejected with remarks. Payment remains locked for the affected order group.' : 'A clearer or corrected prescription has been requested from the customer.');
    }
    setSelected((current) => ({ ...current, status, remarks: finalRemarks, reviewerId: reviewer, reviewedAt: new Date().toISOString() }));
    setDecision('');
    setConfirmApprove(false);
  };

  const chosenDocument = selected?.documents?.[0];
  const documentSession = chosenDocument ? documentSessions[chosenDocument.id] : null;
  const isPdf = chosenDocument?.type === 'application/pdf';

  return (
    <div className="space-y-5 animate-[workspace-in_.24s_ease-out]">
      <section className="relative isolate overflow-hidden rounded-[22px] border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-blue-100 p-5 sm:p-7">
        <div className="absolute -right-4 -top-8 h-44 w-44 rounded-full border-[18px] border-blue-200/45" aria-hidden="true" />
        <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#1A56DB]">PHARMACY OPERATIONS</p>
        <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold text-[#102A58] sm:text-3xl">Prescription verification</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Review documents submitted for medicines supplied by {vendor.name}. Verification decisions are recorded against each medicine and order group.</p>
      </section>

      {notice && <p role="status" aria-live="polite" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">{notice}</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {counts.map(([label, value]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold text-[#1A56DB]">{value}</p><p className="mt-1 text-[10px] text-slate-400">Assigned to your pharmacy</p></article>)}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5">
          <div><h2 className="font-[var(--font-heading)] text-base font-extrabold text-slate-900">Prescription review queue</h2><p className="mt-1 text-xs text-slate-500">Only your pharmacy’s prescription-required order items appear here.</p></div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_190px_170px_140px]">
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} aria-label="Search prescriptions" placeholder="Search prescription, order, customer, medicine" className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-blue-400" />
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }} aria-label="Filter by prescription status" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"><option>All statuses</option>{STATUS_FILTERS.slice(1).map((status) => <option key={status}>{status}</option>)}</select>
            <input type="date" value={dateFilter} onChange={(event) => { setDateFilter(event.target.value); setPage(0); }} aria-label="Filter by submission date" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700" />
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sort prescription tasks" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-left text-xs">
            <thead className="bg-blue-50 text-[10px] uppercase tracking-wider text-blue-800"><tr>{['Prescription ID', 'Order ID', 'Customer', 'Medicine', 'Submitted', 'Status'].map((label) => <th key={label} className="px-4 py-3 font-extrabold">{label}</th>)}<th className="px-4 py-3 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{pageRecords.map((record) => <tr key={record.id} className="hover:bg-blue-50/30"><td className="px-4 py-3.5 font-bold text-slate-800">{record.id}</td><td className="px-4 py-3.5 text-slate-600">{record.orderId}</td><td className="px-4 py-3.5 text-slate-700">{record.customerName}</td><td className="px-4 py-3.5 font-semibold text-slate-800">{record.productName}</td><td className="px-4 py-3.5 text-slate-500">{new Date(record.submittedAt).toLocaleDateString()}</td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(record.status)}`}>{record.status}</span></td><td className="px-4 py-3.5 text-right"><button type="button" onClick={() => openRecord(record)} className="rounded-lg border border-blue-200 px-3 py-1.5 text-[11px] font-bold text-[#1A56DB] hover:bg-blue-50">View details</button></td></tr>)}</tbody>
          </table>
          {!pageRecords.length && <div className="p-12 text-center"><p className="text-sm font-bold text-slate-800">No matching prescription tasks</p><p className="mt-1 text-xs text-slate-500">New customer submissions for {vendor.name} will appear here.</p></div>}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500"><span>{filtered.length ? `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length}` : '0 records'}</span><div className="flex gap-2"><button type="button" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button type="button" disabled={page >= pageCount - 1} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div></div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="prescription-review-title" className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white px-4 py-3 sm:px-5"><div><p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-[#1A56DB]">CONFIDENTIAL PHARMACY REVIEW</p><h2 id="prescription-review-title" className="mt-1 text-sm font-extrabold text-slate-900">{selected.productName}</h2><p className="mt-1 text-[10px] text-slate-500">{selected.id} · Order {selected.orderId} · {selected.customerName}</p></div><button type="button" onClick={() => setSelected(null)} aria-label="Close prescription details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">×</button></header>
            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,.9fr)]">
              <section className="flex min-h-[360px] flex-col border-b border-slate-100 bg-slate-100/70 p-3 sm:p-4 lg:border-b-0 lg:border-r" aria-label="Prescription document preview">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-2.5"><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{chosenDocument?.name || 'No document attached'}</p><p className="text-[10px] text-slate-500">Submitted {new Date(selected.submittedAt).toLocaleString()}</p></div><div className="flex gap-1.5"><button type="button" onClick={() => setZoom((value) => Math.max(.75, value - .25))} aria-label="Zoom out" className="rounded-lg border px-2.5 py-1.5 text-xs">−</button><button type="button" onClick={() => setZoom((value) => Math.min(2, value + .25))} aria-label="Zoom in" className="rounded-lg border px-2.5 py-1.5 text-xs">+</button><button type="button" onClick={() => setRotation((value) => value + 90)} aria-label="Rotate document" className="rounded-lg border px-2.5 py-1.5 text-xs">Rotate</button>{documentSession?.url && <a href={documentSession.url} download={chosenDocument.name} className="rounded-lg border px-2.5 py-1.5 text-xs font-bold text-[#1A56DB]">Download</a>}</div></div>
                <div className="mt-3 flex min-h-[300px] flex-1 items-center justify-center overflow-auto rounded-xl bg-white p-3">{documentSession?.url ? isPdf ? <iframe title={chosenDocument.name} src={documentSession.url} className="h-[55vh] w-full rounded-lg" /> : <img src={documentSession.url} alt={`Prescription uploaded for ${selected.productName}`} style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} className="max-h-[55vh] max-w-full object-contain transition-transform" /> : <div className="max-w-sm text-center"><p className="text-sm font-bold text-slate-700">Document preview unavailable</p><p className="mt-1 text-xs leading-5 text-slate-500">The file is kept in memory for this demo and is no longer available after a browser refresh. The pharmacy can request a replacement from the customer.</p></div>}</div>
              </section>
              <section className="space-y-4 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3"><h3 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Order &amp; medicine</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(selected.status)}`}>{selected.status}</span></div>
                <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs"><div><dt className="text-[10px] text-slate-500">Customer</dt><dd className="mt-1 font-bold text-slate-800">{selected.customerName}</dd></div><div><dt className="text-[10px] text-slate-500">Requested quantity</dt><dd className="mt-1 font-bold text-slate-800">{selected.quantity}</dd></div><div><dt className="text-[10px] text-slate-500">Strength</dt><dd className="mt-1 font-bold text-slate-800">{selected.strength || 'Not specified'}</dd></div><div><dt className="text-[10px] text-slate-500">Dosage form</dt><dd className="mt-1 font-bold text-slate-800">{selected.dosageForm || 'Not specified'}</dd></div><div className="col-span-2"><dt className="text-[10px] text-slate-500">Composition / product information</dt><dd className="mt-1 font-semibold text-slate-800">{selected.composition}</dd></div><div className="col-span-2"><dt className="text-[10px] text-slate-500">Vendor</dt><dd className="mt-1 font-bold text-slate-800">{vendor.name} · {vendor.location}</dd></div><div className="col-span-2"><dt className="text-[10px] text-slate-500">Customer note</dt><dd className="mt-1 text-slate-700">{selected.notes || 'No note provided.'}</dd></div><div className="col-span-2"><dt className="text-[10px] text-slate-500">Order group value</dt><dd className="mt-1 font-bold text-slate-800">Rs. {Number(selected.unitPrice * selected.quantity).toLocaleString('en-NP')} before delivery and other items</dd></div></dl>
                <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] leading-5 text-blue-900">Review the submitted document as authorised pharmacy staff. Sanjeevani does not automatically diagnose or determine medical validity.</div>
                {selected.remarks && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Previous remarks: {selected.remarks}</p>}
                {selected.status === 'Pending Verification' && <button type="button" onClick={startReview} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-[#1A56DB]">Start review</button>}
                {['Pending Verification', 'Under Review'].includes(selected.status) && (
                  <div className="space-y-2.5">
                    <label className="block text-xs font-bold text-slate-700">Review remarks{decision && decision !== 'Approved' ? ' (required)' : ''}<textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} rows="3" maxLength="700" className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-xs" placeholder="Record the reason or what needs clarification" /></label>
                    <div className="grid gap-2 sm:grid-cols-3"><button type="button" onClick={() => { setDecision('Rejected'); if (!remarks.trim()) setRemarks(''); }} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">Reject</button><button type="button" onClick={() => { setDecision('Re-upload Requested'); if (!remarks.trim()) setRemarks(''); }} className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-bold text-amber-800">Request re-upload</button><button type="button" onClick={() => { setDecision('Approved'); setConfirmApprove(true); }} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Approve</button></div>
                    {decision && decision !== 'Approved' && <button type="button" disabled={!remarks.trim()} onClick={() => saveDecision(decision)} className="w-full rounded-lg bg-[#1A56DB] px-3 py-2.5 text-xs font-bold text-white disabled:opacity-50">Confirm {decision.toLowerCase()}</button>}
                  </div>
                )}
                {confirmApprove && <div role="alertdialog" aria-label="Confirm approval" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><p className="text-xs font-bold text-emerald-900">Confirm approval for {selected.productName}?</p><p className="mt-1 text-[10px] text-emerald-800">This pharmacy decision is recorded and may unlock payment after all medicines in this order group are resolved.</p><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setConfirmApprove(false)} className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-900">Cancel</button><button type="button" disabled={!remarks.trim()} onClick={() => saveDecision('Approved')} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">Confirm approval</button></div></div>}
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
