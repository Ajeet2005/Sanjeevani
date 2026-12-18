import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { usePrescriptions } from '../../context/prescriptionStore.js';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

function statusTone(status) {
  if (status === 'Approved') return 'bg-emerald-50 text-emerald-700';
  if (['Rejected', 'Item Removed'].includes(status)) return 'bg-rose-50 text-rose-700';
  if (['Under Review', 'Pending Verification', 'Submitted', 'Re-upload Requested', 'Awaiting Upload'].includes(status)) return 'bg-amber-50 text-amber-800';
  return 'bg-slate-100 text-slate-600';
}

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const { account } = useAccount();
  const { prescriptions, documentSessions, reuploadPrescription } = usePrescriptions();
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState('');
  const customerEmail = String(user?.identifier || account.profile.email).toLowerCase();
  const records = useMemo(() => prescriptions.filter((record) => record.customerEmail?.toLowerCase() === customerEmail), [prescriptions, customerEmail]);
  const notifications = records.flatMap((record) => record.history.filter((event) => ['Submitted', 'Under Review', 'Approved', 'Rejected', 'Re-upload Requested', 'Pending Verification'].includes(event.status)).map((event) => ({ ...event, prescriptionId: record.id, orderId: record.orderId, productName: record.productName }))).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  const handleReupload = (record, file) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) { setNotice('Choose a JPG, PNG, or PDF file.'); return; }
    if (file.size > 10 * 1024 * 1024) { setNotice('The replacement must be no larger than 10 MB.'); return; }
    const document = { id: `DOC-${Date.now()}`, name: file.name, type: file.type, size: file.size, file, url: URL.createObjectURL(file) };
    reuploadPrescription(record.id, document, account.profile.fullName);
    setNotice(`Replacement uploaded for ${record.productName}. It is waiting for pharmacy review.`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-blue-100 px-5 py-6 sm:px-8 sm:py-8">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-[18px] border-blue-200/40" aria-hidden="true" />
        <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#1A56DB]">PRIVATE PHARMACY REVIEW</p>
        <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold text-[#102A58] sm:text-3xl">Prescription verification</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Follow each medicine’s document review, pharmacy decision, and payment availability from one place.</p>
      </section>

      {notice && <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-900">{notice}</p>}

      {notifications.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Prescription updates</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {notifications.slice(0, 4).map((event, index) => (
              <Link key={`${event.prescriptionId}-${event.status}-${index}`} to={`/account/prescriptions#${event.prescriptionId}`} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 hover:border-blue-200">
                <p className="text-xs font-bold text-slate-800">{event.status}: {event.productName}</p>
                <p className="mt-1 text-[10px] text-slate-500">Order {event.orderId} · {new Date(event.date).toLocaleString()}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {records.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl text-[#1A56DB]" aria-hidden="true">℞</span>
          <h2 className="mt-4 font-[var(--font-heading)] text-lg font-extrabold text-slate-900">No prescriptions to track</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">When you submit a prescription for an order, each medicine and supplying pharmacy will appear here with its own review status.</p>
          <Link to="/medicines" className="mt-5 inline-flex rounded-xl bg-[#1A56DB] px-5 py-2.5 text-xs font-bold text-white">Browse medicines</Link>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5"><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Your verification records</h2><p className="mt-1 text-xs text-slate-500">A separate pharmacy decision is recorded for each prescription-required medicine.</p></div>
          <div className="divide-y divide-slate-100">
            {records.map((record) => (
              <article id={record.id} key={record.id} className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-extrabold text-slate-900">{record.productName}</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusTone(record.status)}`}>{record.status}</span></div>
                  <p className="mt-1 text-xs text-slate-600">{record.vendorName} · Order {record.orderId}</p>
                  <p className="mt-1 text-[11px] text-slate-500">Prescription {record.id} · Submitted {new Date(record.submittedAt).toLocaleString()}</p>
                  <p className="mt-2 text-xs text-slate-600">Document: {record.documents.map((document) => document.name).join(', ') || 'Awaiting upload'}</p>
                  {record.remarks && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">Pharmacy remarks: {record.remarks}</p>}
                  <p className="mt-2 text-[11px] text-slate-500">{record.status === 'Approved' ? 'This medicine is approved. Payment unlocks when every remaining medicine in this pharmacy order group is resolved.' : record.status === 'Rejected' ? 'Payment remains unavailable. You may remove the rejected medicine from the unpaid order or submit a replacement document.' : record.status === 'Re-upload Requested' ? 'The pharmacy has asked for a clearer or corrected document.' : 'Payment is unavailable while authorised pharmacy staff review this prescription.'}</p>
                </div>
                <div className="flex flex-wrap items-start gap-2 lg:justify-end">
                  <Link to={`/orders/${encodeURIComponent(record.orderId)}`} className="inline-flex min-h-9 items-center rounded-lg border border-blue-200 px-3 text-[11px] font-bold text-[#1A56DB]">View related order</Link>
                  {record.documents[0] && <button type="button" onClick={() => setPreview({ record, document: record.documents[0] })} className="min-h-9 rounded-lg border border-slate-200 px-3 text-[11px] font-bold text-slate-700">View prescription</button>}
                  {['Rejected', 'Re-upload Requested', 'Awaiting Upload'].includes(record.status) && <label className="inline-flex min-h-9 cursor-pointer items-center rounded-lg bg-[#1A56DB] px-3 text-[11px] font-bold text-white">{record.status === 'Rejected' ? 'Submit replacement' : 'Upload clearer document'}<input type="file" accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(event) => { handleReupload(record, event.target.files[0]); event.target.value = ''; }} /></label>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {preview && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreview(null); }}><section role="dialog" aria-modal="true" aria-labelledby="prescription-preview-title" className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"><header className="flex items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h2 id="prescription-preview-title" className="text-sm font-extrabold text-slate-900">Prescription document</h2><p className="mt-1 text-xs text-slate-500">{preview.document.name} · {preview.record.productName}</p></div><button type="button" onClick={() => setPreview(null)} aria-label="Close preview" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">×</button></header><div className="flex min-h-80 items-center justify-center bg-slate-50 p-4">{documentSessions[preview.document.id]?.url ? preview.document.type === 'application/pdf' ? <iframe title={preview.document.name} src={documentSessions[preview.document.id].url} className="h-[70vh] w-full rounded-lg border bg-white" /> : <img src={documentSessions[preview.document.id].url} alt={preview.document.name} className="max-h-[70vh] max-w-full object-contain" /> : <p className="text-sm text-slate-500">This demo file is no longer available in the current browser session. Upload a replacement to preview it.</p>}</div></section></div>}
    </div>
  );
}
