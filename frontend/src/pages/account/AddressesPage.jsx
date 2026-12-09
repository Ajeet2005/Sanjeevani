/*
 * AddressesPage.jsx — My Addresses (/account/addresses)
 * - Top banner using uploaded soft-blue location map visual
 * - Visual avatar-style label picker (Home, Office, Other)
 * - Address cards with Home / Office / Pin illustration placed on the LEFT side
 */
import { useState } from 'react';
import { useAccount } from '../../context/accountStore.js';
import addressBannerImg from '../../assets/images/account/address-banner.jpg';
import addressHomeImg from '../../assets/images/account/address-home.jpg';
import addressOfficeImg from '../../assets/images/account/address-office.jpg';
import addressPinImg from '../../assets/images/account/address-pin.jpg';

const NEPAL_CITIES = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Biratnagar', 'Butwal'];

const LABEL_OPTIONS = [
  { id: 'Home', label: 'Home', image: addressHomeImg },
  { id: 'Office', label: 'Office', image: addressOfficeImg },
  { id: 'Other', label: 'Other', image: addressPinImg },
];

function getAddressImage(label) {
  const normalized = (label || '').toLowerCase();
  if (normalized === 'home') return addressHomeImg;
  if (normalized === 'office') return addressOfficeImg;
  return addressPinImg;
}

const EMPTY_ADDR = {
  label: 'Home',
  recipientName: '',
  phone: '',
  city: 'Kathmandu',
  street: '',
  note: '',
  isDefault: false,
};

export default function AddressesPage() {
  const { account, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAccount();
  const { addresses } = account;

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDR);
  const [error, setError] = useState('');

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_ADDR,
      recipientName: account.profile.fullName,
      phone: account.profile.phone,
      isDefault: addresses.length === 0,
    });
    setError('');
    setFormOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      recipientName: addr.recipientName,
      phone: addr.phone,
      city: addr.city,
      street: addr.street,
      note: addr.note || '',
      isDefault: addr.isDefault,
    });
    setError('');
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.recipientName.trim() || !form.phone.trim() || !form.street.trim()) {
      setError('Recipient name, phone number, and street address are required.');
      return;
    }
    if (editingId) {
      updateAddress(editingId, form);
    } else {
      addAddress(form);
    }
    setFormOpen(false);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* ─── My Addresses Banner (Using Reference Map Visual) ─── */}
      <section className="relative rounded-3xl border border-blue-100 shadow-xs overflow-hidden bg-gradient-to-r from-[#EFF6FF] via-[#DFECFF] to-[#B8D4FF] min-h-[180px] flex items-center">
        <img
          src={addressBannerImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-90 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#EFF6FF]/95 via-[#DFECFF]/70 to-[#B8D4FF]/15 pointer-events-none"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-md">
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0C2D7F] font-[var(--font-heading)] tracking-tight">
              My Addresses
            </h1>
            <p className="text-xs sm:text-sm text-gray-700 mt-1 leading-relaxed">
              Manage multiple delivery locations and choose your default address.
            </p>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer flex-shrink-0"
          >
            <span>+ Add New Address</span>
          </button>
        </div>
      </section>

      {/* ─── Add / Edit Address Form with Visual Avatar Selector ─── */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-blue-200 shadow-xs p-5 sm:p-6 space-y-5"
          noValidate
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 font-[var(--font-heading)]">
              {editingId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs font-bold text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              Close
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          {/* Avatar-style Address Label Selector */}
          <div>
            <p className="block text-xs font-bold text-gray-700 mb-2.5">
              Select Address Type
            </p>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              {LABEL_OPTIONS.map((opt) => {
                const selected = (form.label || 'Other') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, label: opt.id }))}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                      selected
                        ? 'border-[var(--color-primary)] bg-blue-50/60 shadow-xs'
                        : 'border-gray-200 bg-white hover:border-blue-200'
                    }`}
                  >
                    <img
                      src={opt.image}
                      alt={opt.label}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                    <span
                      className={`text-xs font-bold ${
                        selected ? 'text-[var(--color-primary)]' : 'text-gray-700'
                      }`}
                    >
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="addr-rec" className="block text-xs font-semibold text-gray-700 mb-1">
                Recipient Name
              </label>
              <input
                id="addr-rec"
                type="text"
                value={form.recipientName}
                onChange={(e) => setForm((p) => ({ ...p, recipientName: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="addr-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                Mobile Number
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="addr-city" className="block text-xs font-semibold text-gray-700 mb-1">
                City / District
              </label>
              <select
                id="addr-city"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
              >
                {NEPAL_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="addr-street" className="block text-xs font-semibold text-gray-700 mb-1">
                Street / Ward / Landmark
              </label>
              <input
                id="addr-street"
                type="text"
                value={form.street}
                onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                placeholder="E.g., New Baneshwor, Ward 10, Near Everest Bank"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="addr-note" className="block text-xs font-semibold text-gray-700 mb-1">
                Delivery Note (Optional)
              </label>
              <input
                id="addr-note"
                type="text"
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm((p) => ({ ...p, isDefault: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 accent-[var(--color-primary)] cursor-pointer"
            />
            <span>Set as default delivery address</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs font-bold cursor-pointer"
            >
              {editingId ? 'Save Address' : 'Add Address'}
            </button>
          </div>
        </form>
      )}

      {/* ─── Address Cards Grid (Selected Image on LEFT Side) ─── */}
      {addresses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm font-bold text-gray-800">No saved delivery addresses</p>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            Add an address for faster checkout on medicines and medical equipment rentals.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="px-5 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-bold cursor-pointer"
          >
            Add First Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => {
            const addrImg = getAddressImage(addr.label);
            return (
              <div
                key={addr.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition-shadow hover:shadow-md ${
                  addr.isDefault ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-100'
                }`}
              >
                <div>
                  {/* Top Row: Label Badge + Default Badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center text-[11px] font-extrabold uppercase tracking-wider text-[var(--color-primary)] bg-blue-50 px-3 py-1 rounded-full">
                      {addr.label}
                    </span>

                    {addr.isDefault ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-primary)] bg-blue-50/80 border border-blue-200 px-2.5 py-0.5 rounded-full">
                        <span className="w-3.5 h-3.5 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-[9px]">
                          ✓
                        </span>
                        <span>Default Address</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="text-[11px] font-bold text-gray-500 hover:text-[var(--color-primary)] cursor-pointer"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>

                  {/* Body: Illustration on LEFT + Details on RIGHT */}
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-blue-50/50 border border-blue-100/70 overflow-hidden flex-shrink-0">
                      <img
                        src={addrImg}
                        alt={addr.label}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)] truncate">
                        {addr.recipientName}
                      </p>

                      <p className="flex items-center gap-1.5 text-xs text-gray-600">
                        <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span>{addr.phone}</span>
                      </p>

                      <p className="flex items-start gap-1.5 text-xs text-gray-600 leading-relaxed">
                        <svg className="w-3.5 h-3.5 text-[var(--color-primary)] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                        </svg>
                        <span>
                          {addr.street}, {addr.city}
                        </span>
                      </p>

                      {addr.note && (
                        <p className="text-[11px] text-gray-400 italic pl-5">Note: {addr.note}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Actions: Edit & Delete */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end gap-5 text-xs">
                  <button
                    type="button"
                    onClick={() => openEdit(addr)}
                    className="inline-flex items-center gap-1.5 font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                    </svg>
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAddress(addr.id)}
                    className="inline-flex items-center gap-1.5 font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
