import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';

export default function UploadPrescriptionPage() {
  const { cartItems } = useCart();
  const prescriptionItems = cartItems.filter((item) => item.prescriptionRequired ?? item.requiresPrescription);

  return (
    <div className="min-h-[60vh] bg-[var(--color-gray-50)] px-4 py-10 sm:py-16">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
        <div className="relative isolate overflow-hidden bg-gradient-to-r from-[#164FC7] to-[#1A56DB] px-6 py-7 text-white sm:px-9 sm:py-9">
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-[18px] border-white/10" aria-hidden="true" />
          <p className="text-[10px] font-extrabold uppercase tracking-[.17em] text-blue-100">PHARMACY REVIEW WORKFLOW</p>
          <h1 className="mt-2 font-[var(--font-heading)] text-2xl font-extrabold sm:text-3xl">Submit a prescription</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50">Add prescription-required medicines to your cart and attach a document during checkout. Each supplying pharmacy reviews only the items it provides.</p>
        </div>
        <div className="p-6 sm:p-9">
          {prescriptionItems.length ? (
            <>
              <h2 className="text-sm font-extrabold text-slate-900">Prescription medicines in your cart</h2>
              <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100 px-4">
                {prescriptionItems.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs"><span className="font-bold text-slate-800">{item.name}</span><span className="text-right text-slate-500">{item.vendorName || 'Partner pharmacy'}</span></li>)}
              </ul>
              <Link to="/checkout" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#1A56DB] px-5 text-sm font-bold text-white">Continue to secure checkout</Link>
            </>
          ) : (
            <>
              <h2 className="text-sm font-extrabold text-slate-900">Start with a prescription-required medicine</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">You can add prescription-required and ordinary products together. Ordinary products can be ordered independently while pharmacy staff review prescription items.</p>
              <Link to="/medicines" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#1A56DB] px-5 text-sm font-bold text-white">Browse medicines</Link>
            </>
          )}
          <p className="mt-5 text-[11px] leading-5 text-slate-500">Documents are handled as sensitive information. This static demo keeps uploaded files in the current browser session and does not save file contents in localStorage.</p>
        </div>
      </section>
    </div>
  );
}
