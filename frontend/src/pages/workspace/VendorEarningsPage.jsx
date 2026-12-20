import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import { useAccount } from '../../context/accountStore.js';
import { useCommerce } from '../../context/commerceStore.js';
import { useCurrency } from '../../context/currencyStore.js';
import { getDemoVendor } from '../../data/prescriptionVendors.js';
import { readDemoVendorOrderRows } from '../../data/vendorOrderSeeds.js';
import { getProductById } from '../../data/productCatalog.js';
import { isRentalOrder } from '../../utils/commerceRules.js';

const DATE_FILTERS = [
  ['all', 'All dates'],
  ['7', 'Last 7 days'],
  ['30', 'Last 30 days'],
  ['90', 'Last 90 days'],
];
const REFERENCE_TIME = Date.now();

function parseDate(value) {
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value || '—') : date.toLocaleDateString('en-NP', { year: 'numeric', month: 'short', day: 'numeric' });
}

function StatCard({ title, value, note, emphasis = false }) {
  return (
    <article className={`rounded-2xl border p-4 shadow-sm ${emphasis ? 'border-blue-200 bg-blue-50/70' : 'border-slate-200 bg-white'}`}>
      <p className="text-[11px] font-semibold text-slate-500">{title}</p>
      <p className="mt-1.5 font-[var(--font-heading)] text-xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-[10px] text-slate-500">{note}</p>
    </article>
  );
}

export default function VendorEarningsPage() {
  const { user } = useAuth();
  const { account } = useAccount();
  const { formatPrice } = useCurrency();
  const { vendorId, commissionRate, payoutRequests, getVendorEarnings, requestPayout } = useCommerce();
  const vendor = getDemoVendor(user?.identifier);
  const earnings = getVendorEarnings(vendorId || vendor.id);
  const [amount, setAmount] = useState('');
  const [destinationLabel, setDestinationLabel] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [feedback, setFeedback] = useState('');
  const workspaceOrders = readDemoVendorOrderRows(vendorId || vendor.id);

  const transactions = useMemo(() => {
    const accountTransactions = [];
    const accountOrderIds = new Set();
    for (const order of account.orders || []) {
      const matchingItems = (order.items || []).filter((item) => {
        const product = getProductById(item.id);
        return (item.vendorId || product?.vendorId || order.vendorId) === (vendorId || vendor.id);
      });
      if (!matchingItems.length || isRentalOrder(order)) continue;
      accountOrderIds.add(order.id);
      for (const item of matchingItems) {
        if (isRentalOrder(order, item)) continue;
        if (order.paymentStatus !== 'Paid' || item.status === 'Cancelled' || order.status === 'Cancelled') continue;
        accountTransactions.push({
          id: `${order.id}-${item.id}`,
          orderId: order.id,
          name: item.name,
          date: order.date,
          gross: Number(item.price || 0) * Number(item.qty || 1),
          status: item.status || order.status,
          commissionRate: item.commissionRate ?? order.commissionRate ?? commissionRate,
        });
      }
    }
    const seedTransactions = workspaceOrders.filter((order) => !accountOrderIds.has(order.id)).map((order) => ({
      id: order.id,
      orderId: order.id,
      name: order.name,
      date: order.date,
      gross: Number(order.amount || 0),
      status: order.status,
      commissionRate: order.commissionRate ?? commissionRate,
    }));
    return [...accountTransactions, ...seedTransactions].sort((first, second) => parseDate(second.date) - parseDate(first.date));
  }, [account.orders, commissionRate, vendor.id, vendorId, workspaceOrders]);

  const filteredTransactions = transactions.filter((transaction) => {
    if (dateFilter === 'all') return true;
    const days = Number(dateFilter);
    const timestamp = parseDate(transaction.date);
    return timestamp && REFERENCE_TIME - timestamp <= days * 86400000;
  });
  const vendorPayouts = payoutRequests.filter((request) => request.vendorId === (vendorId || vendor.id));

  const handlePayoutSubmit = (event) => {
    event.preventDefault();
    const result = requestPayout({ amount, method: 'Khalti demo settlement', destinationLabel });
    setFeedback(result.ok ? `Payout request ${result.request.id} is awaiting Admin review. No funds were transferred.` : result.error);
    if (result.ok) {
      setAmount('');
      setDestinationLabel('');
    }
  };

  const statCards = [
    ['Total sales', formatPrice(earnings.totalSales), 'Paid purchase orders only'],
    ['Gross revenue', formatPrice(earnings.grossRevenue), 'Delivered product sales'],
    ['Platform commission', formatPrice(earnings.commission), `${commissionRate}% applied to completed sales`],
    ['Refund deductions', formatPrice(earnings.refundDeductions), 'Refunds processing or completed'],
    ['Pending earnings', formatPrice(earnings.pendingEarnings), 'Paid orders not yet delivered'],
    ['Available balance', formatPrice(earnings.availableBalance), 'After refunds and reserved payouts', true],
    ['Total paid out', formatPrice(earnings.totalPaidOut), 'Simulated completed settlements'],
  ];

  return (
    <div className="space-y-5">
      <header className="rounded-2xl bg-[#0C2D7F] px-5 py-5 text-white sm:px-7">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-200">Vendor finances</p>
        <h1 className="mt-1 font-[var(--font-heading)] text-xl font-extrabold sm:text-2xl">Earnings & payouts</h1>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-blue-100">A clear demo ledger for settled product sales, commission, returns, and payout requests. Rental security deposits are excluded and no real money moves.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(([title, value, note, emphasis]) => <StatCard key={title} title={title} value={value} note={note} emphasis={emphasis} />)}
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Request a payout</h2><p className="mt-1 text-[11px] text-slate-500">Request up to your available settled balance.</p></div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1A56DB]">Khalti demo only</span>
          </div>
          <form onSubmit={handlePayoutSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">Amount (Rs.)
              <input type="number" min="0.01" max={earnings.availableBalance} step="0.01" inputMode="decimal" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter amount" className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs" />
            </label>
            <label className="text-xs font-bold text-slate-700">Payout method
              <select value="Khalti demo settlement" disabled className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600"><option>Khalti demo settlement</option></select>
            </label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Optional demo wallet label
              <input type="text" maxLength={60} value={destinationLabel} onChange={(event) => setDestinationLabel(event.target.value)} placeholder="e.g. Main business wallet" className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs font-normal" />
            </label>
            <button type="submit" disabled={earnings.availableBalance <= 0 || !amount} className="min-h-10 rounded-xl bg-[#1A56DB] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:justify-self-start">Submit request</button>
          </form>
          {feedback && <p role="status" className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">{feedback}</p>}
          <p className="mt-3 text-[10px] leading-4 text-slate-500">Payout requests reserve balance immediately. Admin approval and completion are simulated; no Khalti API or external transfer is used.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">How the balance is calculated</h2>
          <dl className="mt-3 space-y-2 text-[11px]">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Completed sales</dt><dd className="font-bold text-slate-800">{formatPrice(earnings.grossRevenue)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Commission ({commissionRate}%)</dt><dd className="font-bold text-slate-800">−{formatPrice(earnings.commission)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Refund deductions</dt><dd className="font-bold text-slate-800">−{formatPrice(earnings.refundDeductions)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Reserved & paid out</dt><dd className="font-bold text-slate-800">−{formatPrice(earnings.totalPaidOut + earnings.reservedPayouts)}</dd></div>
            <div className="flex justify-between gap-3 border-t border-slate-100 pt-2"><dt className="font-extrabold text-slate-800">Available balance</dt><dd className="font-extrabold text-[#1A56DB]">{formatPrice(earnings.availableBalance)}</dd></div>
          </dl>
          <p className="mt-3 text-[10px] leading-4 text-slate-500">Each new order records the Admin-configured commission rate at order creation. Rental deposits and cancelled or unpaid orders are excluded.</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Sales ledger</h2><p className="mt-1 text-[10px] text-slate-500">Settled sales contribute to available balance; paid processing orders remain pending.</p></div>
          <label className="flex items-center gap-2 text-[10px] font-bold text-slate-600">Date range
            <select value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-[10px]">{DATE_FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Product / record</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Gross</th><th className="px-4 py-3">Commission</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((transaction) => <tr key={transaction.id}><td className="px-4 py-3 font-bold text-slate-800">{transaction.orderId}</td><td className="max-w-[240px] truncate px-4 py-3 text-slate-600">{transaction.name}</td><td className="px-4 py-3 text-slate-600">{formatDate(transaction.date)}</td><td className="px-4 py-3 font-semibold text-slate-800">{formatPrice(transaction.gross)}</td><td className="px-4 py-3 text-slate-600">{formatPrice(transaction.status === 'Delivered' || transaction.status === 'Completed' ? transaction.gross * Number(transaction.commissionRate || 0) / 100 : 0)}</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700">{transaction.status}</span></td></tr>)}
              {!filteredTransactions.length && <tr><td colSpan="6" className="px-4 py-9 text-center text-xs text-slate-500">No sales match this date range.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-3"><div><h2 className="font-[var(--font-heading)] text-sm font-extrabold text-slate-900">Payout request history</h2><p className="mt-1 text-[10px] text-slate-500">Your requests and Admin decisions are shared with the settlement workspace.</p></div><Link to="/vendor/returns" className="text-[10px] font-bold text-[#1A56DB] hover:underline">Review returns</Link></div>
        {vendorPayouts.length ? <div className="mt-3 divide-y divide-slate-100">{vendorPayouts.map((request) => <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-xs font-bold text-slate-800">{request.id} · {formatPrice(request.amount)}</p><p className="mt-1 text-[10px] text-slate-500">{request.method}{request.destinationLabel ? ` · ${request.destinationLabel}` : ''} · {formatDate(request.createdAt)}{request.reason ? ` · ${request.reason}` : ''}</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-[#1A56DB]">{request.status}</span></div>)}</div> : <p className="mt-3 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-xs text-slate-500">No payout requests yet.</p>}
      </section>
    </div>
  );
}