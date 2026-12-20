import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { useCommerce } from '../../context/commerceStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { getProductById } from '../../data/productCatalog.js';
import { RETURN_REASONS, getItemPaidAmount, getReturnEligibility } from '../../utils/commerceRules.js';

const MAX_EVIDENCE_FILES = 2;
const MAX_EVIDENCE_BYTES = 512 * 1024;

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, size: file.size, dataUrl: String(reader.result || '') });
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-NP', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function ReturnRequestsPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const { returnRequests, returnWindowDays, createReturnRequest, escalateReturnRequest } = useCommerce();
  const customerId = String(user?.identifier || '').toLowerCase();
  const customerRequests = returnRequests.filter((request) => request.customerId === customerId);
  const [orderId, setOrderId] = useState(searchParams.get('order') || '');
  const [itemId, setItemId] = useState(searchParams.get('item') || '');
  const [reason, setReason] = useState('');
  const [explanation, setExplanation] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [evidence, setEvidence] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [evidenceError, setEvidenceError] = useState('');

  const selectedOrder = account.orders.find((order) => order.id === orderId);
  const itemOptions = useMemo(() => (selectedOrder?.items || []).map((item) => {
    const product = getProductById(item.id);
    return {
      item,
      product,
      eligibility: getReturnEligibility(selectedOrder, item, { product, priorRequests: customerRequests, returnWindowDays }),
    };
  }), [selectedOrder, customerRequests, returnWindowDays]);
  const selectedEntry = itemOptions.find((entry) => entry.item.id === itemId) || null;

  const handleOrderChange = (nextOrderId) => {
    setOrderId(nextOrderId);
    const nextOrder = account.orders.find((order) => order.id === nextOrderId);
    const firstEligible = (nextOrder?.items || []).find((item) => {
      const product = getProductById(item.id);
      return getReturnEligibility(nextOrder, item, { product, priorRequests: customerRequests, returnWindowDays }).eligible;
    });
    setItemId(firstEligible?.id || '');
    setQuantity('1');
    setFeedback('');
  };

  const handleItemChange = (nextItemId) => {
    setItemId(nextItemId);
    setQuantity('1');
    setFeedback('');
  };

  const handleEvidenceChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    setEvidenceError('');
    if (files.length > MAX_EVIDENCE_FILES) {
      setEvidenceError(`Select no more than ${MAX_EVIDENCE_FILES} images.`);
      return;
    }
    const invalid = files.find((file) => !file.type.startsWith('image/') || file.size > MAX_EVIDENCE_BYTES);
    if (invalid) {
      setEvidenceError(`${invalid.name} must be an image no larger than 1 MB.`);
      return;
    }
    try {
      setEvidence(await Promise.all(files.map(readImage)));
    } catch (error) {
      setEvidenceError(error.message);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedOrder || !selectedEntry?.eligibility.eligible) {
      setFeedback(selectedEntry?.eligibility.reason || 'Choose a delivered order item that meets the return policy.');
      return;
    }
    const result = createReturnRequest({
      order: selectedOrder,
      item: selectedEntry.item,
      product: selectedEntry.product,
      reason,
      explanation,
      quantity,
      evidence,
    });
    setFeedback(result.ok ? `Return request ${result.request.id} was submitted for review.` : result.error);
    if (result.ok) {
      setReason('');
      setExplanation('');
      setQuantity('1');
      setEvidence([]);
    }
  };

  const eligibleOrders = account.orders.filter((order) => order.items?.some((item) => {
    const product = getProductById(item.id);
    return getReturnEligibility(order, item, { product, priorRequests: customerRequests, returnWindowDays }).eligible;
  }));

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-[#0C2D7F] px-5 py-5 text-white sm:px-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Order care</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">Returns & refunds</h1>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-blue-100">Request a return for eligible delivered items, review decisions, and follow the simulated refund status. Demo requests are saved in this browser only.</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Start a return request</h2>
        <p className="mt-1 text-[11px] leading-5 text-slate-500">Paid items must be delivered within the last {returnWindowDays} days. Prescription and explicitly restricted products are not eligible in this demo.</p>
        <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Delivered order
            <select value={orderId} onChange={(event) => handleOrderChange(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
              <option value="">Choose an eligible order</option>
              {eligibleOrders.map((order) => <option key={order.id} value={order.id}>{order.id} · {order.date}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">Order item
            <select value={itemId} onChange={(event) => handleItemChange(event.target.value)} disabled={!selectedOrder} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium disabled:bg-slate-50">
              <option value="">Choose an item</option>
              {itemOptions.map(({ item, eligibility }) => <option key={item.id} value={item.id} disabled={!eligibility.eligible}>{item.name}{eligibility.eligible ? '' : ' · Not eligible'}</option>)}
            </select>
          </label>

          {selectedEntry && (
            <div className={`sm:col-span-2 rounded-xl px-3.5 py-3 text-xs ${selectedEntry.eligibility.eligible ? 'border border-emerald-100 bg-emerald-50 text-emerald-800' : 'border border-amber-100 bg-amber-50 text-amber-900'}`} role="status">
              {selectedEntry.eligibility.eligible
                ? `Eligible · ${selectedEntry.eligibility.daysRemaining} days left in the return window · Maximum refundable item value ${formatPrice(getItemPaidAmount(selectedOrder, selectedEntry.item))}.`
                : selectedEntry.eligibility.reason}
            </div>
          )}

          <label className="text-xs font-bold text-slate-700">Reason
            <select required value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium">
              <option value="">Choose a reason</option>{RETURN_REASONS.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">Quantity to return
            <input type="number" min="1" max={selectedEntry?.item.qty || 1} value={quantity} onChange={(event) => setQuantity(event.target.value)} required inputMode="numeric" className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs" />
          </label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Explanation <span className="font-normal text-slate-500">(optional)</span>
            <textarea maxLength={1000} rows={3} value={explanation} onChange={(event) => setExplanation(event.target.value)} placeholder="Add details that help the vendor review your request." className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-normal outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">Supporting images <span className="font-normal text-slate-500">(up to 2 images, 512 KB each)</span>
            <input type="file" accept="image/*" multiple onChange={handleEvidenceChange} className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#1A56DB]" />
          </label>
          {evidenceError && <p role="alert" className="sm:col-span-2 text-xs font-semibold text-rose-700">{evidenceError}</p>}
          {evidence.length > 0 && (
            <div className="flex flex-wrap gap-2 sm:col-span-2" aria-label="Selected evidence">
              {evidence.map((file) => <img key={file.name} src={file.dataUrl} alt={`Evidence: ${file.name}`} className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />)}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={!selectedEntry?.eligibility.eligible || Boolean(evidenceError)} className="min-h-10 rounded-xl bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">Submit return request</button>
            <p className="text-[10px] text-slate-500">Refunds are simulated and capped at the original paid item amount; no Khalti refund is initiated.</p>
          </div>
        </form>
        {feedback && <p role="status" className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">{feedback}</p>}
      </section>

      <section className="space-y-3" aria-labelledby="return-history-title">
        <div className="flex items-end justify-between gap-3">
          <div><h2 id="return-history-title" className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Your requests</h2><p className="mt-1 text-[11px] text-slate-500">{customerRequests.length} saved return {customerRequests.length === 1 ? 'request' : 'requests'}</p></div>
          <Link to="/account/orders" className="text-xs font-bold text-[#1A56DB] hover:underline">View orders</Link>
        </div>
        {customerRequests.length ? customerRequests.map((request) => (
          <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{request.id} · Order {request.orderId}</p><h3 className="mt-1 text-sm font-extrabold text-slate-900">{request.itemName} <span className="font-semibold text-slate-500">× {request.quantity}</span></h3><p className="mt-1 text-xs text-slate-600">{request.reason} · {formatPrice(request.refundAmount)}</p></div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1A56DB]">{request.status}</span>
            </div>
            {request.explanation && <p className="mt-3 text-xs leading-5 text-slate-600">{request.explanation}</p>}
            {request.decisionRemark && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Decision note: {request.decisionRemark}</p>}
            {request.evidence?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{request.evidence.map((file) => file.dataUrl ? <img key={file.name} src={file.dataUrl} alt={`Return evidence: ${file.name}`} className="h-14 w-14 rounded-lg border border-slate-200 object-cover" /> : <span key={file.name} className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{file.name}</span>)}</div>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <p className="text-[10px] text-slate-500">Payment reference {request.paymentReference} · Submitted {formatDate(request.createdAt)}{request.escalated ? ' · Escalated to Admin' : ''}</p>
              {!request.escalated && request.status !== 'Closed' && <button type="button" onClick={() => setFeedback(escalateReturnRequest(request.id).ok ? 'Your request was flagged for Admin review.' : 'Could not escalate this request.')} className="text-[10px] font-bold text-[#1A56DB] hover:underline">Escalate to Sanjeevani Admin</button>}
            </div>
            <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1" aria-label="Return status history">{request.history?.map((entry, index) => <li key={`${entry.status}-${entry.at}-${index}`} className="text-[9px] text-slate-500">{entry.status} · {formatDate(entry.at)}</li>)}</ol>
          </article>
        )) : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-9 text-center text-xs text-slate-500">You have not submitted a return request yet.</div>}
      </section>
    </div>
  );
}