/*
 * OrderInvoiceModal.jsx — Realistic Handwritten-Style Pharmacy Invoice Modal
 * Styled like an authentic Nepali medical store paper bill with cursive pharmacist
 * signature, Khalti blue stamp, perforated receipt cut line, and Print / Download actions.
 */
import { useCurrency } from '../../context/currencyStore.js';

const HANDWRITTEN_STYLE = {
  fontFamily: "'Segoe Script', 'Bradley Hand', 'Brush Script MT', cursive",
};

export default function OrderInvoiceModal({ order, customer, onClose }) {
  const { formatPrice } = useCurrency();

  if (!order) return null;

  const billNumber = order.id.replace('ORD-', 'INV-');

  const handleDownloadHtml = () => {
    const rowsHtml = order.items
      .map(
        (item, idx) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px dashed #cbd5e1;">${idx + 1}. ${item.name}</td>
            <td style="padding:8px;border-bottom:1px dashed #cbd5e1;text-align:center;">${item.qty}</td>
            <td style="padding:8px;border-bottom:1px dashed #cbd5e1;text-align:right;">${formatPrice(item.price)}</td>
            <td style="padding:8px;border-bottom:1px dashed #cbd5e1;text-align:right;font-weight:700;">${formatPrice(item.price * item.qty)}</td>
          </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Sanjeevani Invoice ${billNumber}</title></head>
<body style="font-family:Georgia,serif;background:#f8fafc;padding:32px;">
  <div style="max-width:640px;margin:0 auto;background:#fffdf7;border:1px solid #e2e8f0;border-radius:16px;padding:28px;">
    <div style="display:flex;justify-content:space-between;border-bottom:2px dashed #cbd5e1;padding-bottom:16px;">
      <div>
        <h2 style="margin:0;color:#1A56DB;font-family:sans-serif;">SANJEEVANI PHARMACY</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#475569;">Kathmandu, Nepal · DDA Verified Partner Store</p>
      </div>
      <div style="text-align:right;font-size:12px;">
        <strong>Bill No:</strong> ${billNumber}<br/>
        <strong>Date:</strong> ${order.date}
      </div>
    </div>
    <p style="font-size:13px;margin:16px 0;">
      <strong>Patient / Customer:</strong> <span style="font-family:cursive;">${customer.fullName}</span> (${customer.phone})<br/>
      <strong>Delivery Address:</strong> <span style="font-family:cursive;">${order.deliveryAddress}</span>
    </p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="border-bottom:2px solid #94a3b8;text-align:left;">
          <th style="padding:8px;">Particulars</th>
          <th style="padding:8px;text-align:center;">Qty</th>
          <th style="padding:8px;text-align:right;">Rate</th>
          <th style="padding:8px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div style="margin-top:16px;border-top:2px dashed #94a3b8;padding-top:12px;text-align:right;font-size:13px;">
      <div>Subtotal: <strong>${formatPrice(order.subtotal)}</strong></div>
      <div>Delivery Fee: <strong>${formatPrice(order.deliveryFee)}</strong></div>
      <div style="font-size:18px;margin-top:6px;">Total (All taxes included): <strong>${formatPrice(order.total)}</strong></div>
    </div>
    <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:flex-end;">
      <div style="border:2px solid #1A56DB;color:#1A56DB;padding:4px 12px;font-weight:800;font-size:12px;transform:rotate(-5deg);">
        PAID · ${order.paymentMethod.toUpperCase()} (${order.transactionId})
      </div>
      <div style="text-align:right;">
        <div style="font-family:cursive;font-size:20px;color:#1e293b;">R. Adhikari</div>
        <div style="border-top:1px solid #64748b;font-size:11px;color:#64748b;padding-top:2px;">Dispensing Pharmacist</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${billNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${billNumber}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-[#FFFDF7] rounded-3xl border border-amber-200/80 shadow-2xl p-6 sm:p-8 my-auto text-gray-800 relative">
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[var(--color-primary)] text-white text-[11px] font-extrabold tracking-wider">
              PHARMACY BILL
            </span>
            <span className="text-xs font-mono text-gray-500">{billNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
            >
              Print
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold cursor-pointer"
            >
              Download Bill
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-full bg-amber-100/70 hover:bg-amber-200/80 text-gray-700 flex items-center justify-center cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Store Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-5 pb-4 border-b-2 border-dashed border-amber-300/70">
          <div>
            <h2 className="text-xl font-black tracking-tight text-[var(--color-primary)] font-[var(--font-heading)]">
              SANJEEVANI PHARMACY
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              Kathmandu, Nepal · DDA Licensed Healthcare Partner
            </p>
            <p className="text-[11px] text-gray-500">
              PAN: 601234567 · support@sanjeevani.com.np
            </p>
          </div>

          <div className="text-xs space-y-1 sm:text-right">
            <p>
              <span className="text-gray-500">Invoice No:</span>{' '}
              <span style={HANDWRITTEN_STYLE} className="text-sm font-bold text-gray-900">
                {billNumber}
              </span>
            </p>
            <p>
              <span className="text-gray-500">Order Ref:</span>{' '}
              <span className="font-mono font-semibold text-gray-800">{order.id}</span>
            </p>
            <p>
              <span className="text-gray-500">Date:</span>{' '}
              <span style={HANDWRITTEN_STYLE} className="text-sm text-gray-900">
                {order.date}
              </span>
            </p>
          </div>
        </div>

        {/* Handwritten Customer Lines */}
        <div className="py-4 space-y-1.5 text-xs sm:text-sm border-b border-amber-200/80">
          <div className="flex flex-wrap gap-x-2 border-b border-dotted border-amber-300/80 pb-1">
            <span className="text-gray-500 font-semibold">Patient / Customer:</span>
            <span style={HANDWRITTEN_STYLE} className="text-base text-slate-900">
              {customer.fullName} ({customer.phone})
            </span>
          </div>
          <div className="flex flex-wrap gap-x-2 border-b border-dotted border-amber-300/80 pb-1">
            <span className="text-gray-500 font-semibold">Delivery Address:</span>
            <span style={HANDWRITTEN_STYLE} className="text-base text-slate-900">
              {order.deliveryAddress}
            </span>
          </div>
        </div>

        {/* Ruled Item Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-amber-300 text-gray-600 uppercase text-[11px] tracking-wider">
                <th className="py-2 text-left">Particulars</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dashed divide-amber-200">
              {order.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-2">
                    <span style={HANDWRITTEN_STYLE} className="text-sm sm:text-base text-slate-900">
                      {idx + 1}. {item.name}
                    </span>
                  </td>
                  <td className="py-2.5 text-center font-mono text-gray-800">{item.qty}</td>
                  <td className="py-2.5 text-right font-mono text-gray-700">
                    {formatPrice(item.price)}
                  </td>
                  <td className="py-2.5 text-right font-mono font-bold text-gray-900">
                    {formatPrice(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Perforated Cut Divider + Totals */}
        <div className="relative my-5 flex items-center" aria-hidden="true">
          <span className="-ml-8 w-4 h-4 rounded-full bg-slate-900/20 flex-shrink-0" />
          <div className="w-full border-t-2 border-dashed border-amber-300" />
          <span className="-mr-8 w-4 h-4 rounded-full bg-slate-900/20 flex-shrink-0" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          {/* Blue Ink Stamp + Pharmacist Handwritten Signature */}
          <div className="flex items-center gap-6">
            <div className="border-2 border-[var(--color-primary)] text-[var(--color-primary)] px-3 py-1.5 rounded-lg -rotate-6 text-[10px] font-black uppercase tracking-wider select-none">
              <div>PAID · KHALTI</div>
              <div className="font-mono text-[9px] font-bold">{order.transactionId}</div>
            </div>

            <div>
              <p style={HANDWRITTEN_STYLE} className="text-xl text-slate-800 leading-none">
                R. Adhikari
              </p>
              <p className="text-[10px] text-gray-500 border-t border-gray-400 pt-1 mt-1">
                Verified Pharmacist Sign
              </p>
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-1 text-xs sm:text-sm sm:text-right min-w-[200px]">
            <div className="flex justify-between sm:justify-end gap-6 text-gray-600">
              <span>Subtotal:</span>
              <span className="font-mono font-semibold text-gray-900">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between sm:justify-end gap-6 text-gray-600">
              <span>Delivery Fee:</span>
              <span className="font-mono font-semibold text-gray-900">{formatPrice(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between sm:justify-end gap-6 pt-2 border-t border-dashed border-amber-300 text-base font-black text-gray-900">
              <span>Total:</span>
              <span className="font-mono">{formatPrice(order.total)}</span>
            </div>
            <p className="text-[10px] text-gray-500">All taxes included</p>
          </div>
        </div>
      </div>
    </div>
  );
}
