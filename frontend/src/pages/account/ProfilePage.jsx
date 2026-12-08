/*
 * ProfilePage.jsx — Personal Information (/account)
 * Features Image 2's soft blue healthcare banner with stethoscope visual,
 * verified email/phone badges, ticket-cut Personal Information card,
 * and interactive Edit Profile modal with 6 preset avatars + custom photo upload.
 */
import { useState, useRef } from 'react';
import { useAccount } from '../../context/accountStore.js';
import { PRESET_AVATARS } from '../../context/accountStore.js';
import ProfileAvatar from '../../components/account/ProfileAvatar.jsx';
import stethoscopeImg from '../../assets/images/preloader_stethoscope.png';

export default function ProfilePage() {
  const { account, updateProfile, verifyContact } = useAccount();
  const { profile } = account;

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    dob: profile.dob,
    gender: profile.gender,
    avatar: profile.avatar,
  });

  const openEditModal = () => {
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      dob: profile.dob,
      gender: profile.gender,
      avatar: profile.avatar || { type: 'preset', id: 'avatar-1', url: '' },
    });
    setSaveError('');
    setEditOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSaveError('Please select a valid PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSaveError('Image size must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSaveError('');
      setForm((prev) => ({
        ...prev,
        avatar: { type: 'upload', id: 'custom', url: String(reader.result || '') },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setSaveError('Full name, email address, and phone number are required.');
      return;
    }
    setSaveError('');
    setSaving(true);
    setTimeout(() => {
      updateProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        dob: form.dob.trim(),
        gender: form.gender,
        avatar: form.avatar,
      });
      setSaving(false);
      setEditOpen(false);
      setSaveSuccess('Profile updated successfully.');
      setTimeout(() => setSaveSuccess(''), 3000);
    }, 250);
  };

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center justify-between" role="status">
          <span>{saveSuccess}</span>
          <button
            type="button"
            onClick={() => setSaveSuccess('')}
            className="text-emerald-700 hover:underline text-xs cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ─── Hero Profile Banner (Image 2 Aesthetic + Stethoscope Visual) ─── */}
      <section className="relative rounded-3xl border border-blue-100/80 shadow-xs overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#E6F1FE] to-[#D8EAFE] p-5 sm:p-8">
        {/* Faint medical cross watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute right-28 sm:right-44 top-4 w-28 h-28 text-blue-300/35 pointer-events-none select-none"
        >
          <path
            fill="currentColor"
            d="M36 10h28v26h26v28H64v26H36V64H10V36h26V10z"
          />
        </svg>

        {/* Stethoscope visual on bottom-right matching Image 2 */}
        <img
          src={stethoscopeImg}
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute -right-4 bottom-0 w-44 md:w-52 opacity-85 pointer-events-none select-none drop-shadow-md"
        />

        {/* Top Row: Avatar, Name/Contacts, Edit Profile CTA */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="p-1 rounded-full bg-white shadow-md flex-shrink-0">
              <ProfileAvatar avatar={profile.avatar} name={profile.fullName} className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-[var(--font-heading)] truncate">
                {profile.fullName}
              </h1>

              <div className="mt-1.5 space-y-1 text-xs sm:text-sm text-gray-600">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate">{profile.email}</span>
                  {profile.emailVerified ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => verifyContact('email')}
                      className="text-[11px] font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Verify Email
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span>{profile.phone}</span>
                  {profile.phoneVerified ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => verifyContact('phone')}
                      className="text-[11px] font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Verify Phone
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="self-start sm:self-center inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
            </svg>
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Tucked White Personal Information Card with Perforated Cut Divider */}
        <div className="relative z-10 mt-7 bg-white rounded-2xl border border-blue-100/90 shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm sm:text-base font-extrabold text-gray-900 font-[var(--font-heading)] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
              <span>Personal Information</span>
            </h2>
            <span className="text-[11px] font-semibold text-gray-400">Customer Account</span>
          </div>

          {/* Perforated Cut Line matching Promo / Receipt Aesthetic */}
          <div className="relative my-3.5 flex items-center" aria-hidden="true">
            <span className="-ml-7 w-4 h-4 rounded-full bg-[#E8F2FE] border border-blue-100 flex-shrink-0" />
            <div className="w-full border-t-2 border-dashed border-blue-100" />
            <span className="-mr-7 w-4 h-4 rounded-full bg-[#E3EFFD] border border-blue-100 flex-shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-1">
            <div>
              <p className="text-[11px] font-semibold text-gray-400">Full Name</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">{profile.fullName}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-400">Email Address</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5 truncate">{profile.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-400">Phone Number</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">{profile.phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-400">Date of Birth</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">{profile.dob || 'Not set'}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-400">Gender</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">{profile.gender || 'Not set'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Edit Profile Modal (6 Preset Avatars + Custom Photo Upload) ─── */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditOpen(false);
          }}
        >
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 sm:p-7 my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 font-[var(--font-heading)]">
                Edit Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile modal"
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-5" noValidate>
              {/* Avatar Selection: 6 Presets + Custom Upload */}
              <div>
                <p className="text-xs font-bold text-gray-700 mb-3">
                  Choose Profile Avatar or Upload Your Own
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="p-0.5 rounded-full ring-2 ring-[var(--color-primary)]">
                    <ProfileAvatar avatar={form.avatar} name={form.fullName} className="w-16 h-16" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_AVATARS.map((preset) => {
                      const isSelected =
                        form.avatar?.type === 'preset' && form.avatar?.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, avatar: { type: 'preset', id: preset.id, url: '' } }))
                          }
                          title={preset.label}
                          aria-label={`Select ${preset.label} avatar`}
                          className={`rounded-full p-0.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'ring-2 ring-[var(--color-primary)] scale-105'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                        >
                          <ProfileAvatar
                            avatar={{ type: 'preset', id: preset.id }}
                            name={preset.label}
                            className="w-10 h-10"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl border border-dashed border-[var(--color-primary)] bg-blue-50/50 hover:bg-blue-50 text-xs font-bold text-[var(--color-primary)] transition-colors cursor-pointer"
                    >
                      Upload Photo
                    </button>
                  </div>
                </div>
              </div>

              {saveError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
                  {saveError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-dob" className="block text-xs font-semibold text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    id="prof-dob"
                    type="text"
                    value={form.dob}
                    onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
                    placeholder="15 Apr 1998"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-gender" className="block text-xs font-semibold text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    id="prof-gender"
                    value={form.gender}
                    onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
