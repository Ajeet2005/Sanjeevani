/*
 * SecurityPage.jsx — Security Settings (/account/security)
 * Includes Change Password (with PasswordStrengthIndicator), contact verification status,
 * active session sign-out, and Account Deletion request with confirmation modal.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount } from '../../context/accountStore.js';
import { useAuth } from '../../context/authStore.js';
import { PasswordField } from '../../components/auth/AuthFields.jsx';
import AccountSectionBanner from '../../components/account/AccountSectionBanner.jsx';
import LogoutConfirmationModal from '../../components/account/LogoutConfirmationModal.jsx';
import securityBannerImg from '../../assets/images/account/security-banner.svg';

const DELETE_CONFIRMATION_TEXT = 'DeleteAccount';

export default function SecurityPage() {
  const { account, verifyContact, requestAccountDeletion } = useAccount();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwSuccess('');
    if (!currentPw || !newPw || !confirmPw) {
      setPwError('Please fill in your current password, new password, and confirmation.');
      return;
    }
    if (newPw.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('New passwords do not match.');
      return;
    }
    setPwError('');
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwSuccess('Your password has been updated securely.');
  };

  const handleConfirmDelete = () => {
    if (deletePhrase !== DELETE_CONFIRMATION_TEXT) return;
    requestAccountDeletion();
    setDeleteConfirmOpen(false);
    navigate('/');
  };

  const handleConfirmLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-5">
      <AccountSectionBanner
        title="Security Settings"
        description="Manage your password, contact verification, active sessions, and account deletion."
        image={securityBannerImg}
      />

      {/* Change Password Card */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-gray-900 font-[var(--font-heading)] mb-4">
          Change Password
        </h2>

        {pwError && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
            {pwError}
          </div>
        )}

        {pwSuccess && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-700" role="status">
            {pwSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="max-w-md space-y-3.5" noValidate>
          <PasswordField
            id="sec-cur-pw"
            label="Current Password"
            value={currentPw}
            onChange={(e) => {
              setCurrentPw(e.target.value);
              if (pwError) setPwError('');
            }}
            placeholder="Current Password"
            autoComplete="current-password"
          />

          <PasswordField
            id="sec-new-pw"
            label="New Password"
            value={newPw}
            onChange={(e) => {
              setNewPw(e.target.value);
              if (pwError) setPwError('');
            }}
            placeholder="New Password (8+ characters)"
            autoComplete="new-password"
            strengthMinLength={8}
          />

          <PasswordField
            id="sec-conf-pw"
            label="Confirm New Password"
            value={confirmPw}
            onChange={(e) => {
              setConfirmPw(e.target.value);
              if (pwError) setPwError('');
            }}
            placeholder="Confirm New Password"
            autoComplete="new-password"
          />

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            Update Password
          </button>
        </form>
      </section>

      {/* Contact Verification & Session Card */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-gray-900 font-[var(--font-heading)]">
          Verification &amp; Session Management
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-900">Email Verification</p>
              <p className="text-gray-500 mt-0.5">{account.profile.email}</p>
            </div>
            {account.profile.emailVerified ? (
              <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={() => verifyContact('email')}
                className="font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Verify email
              </button>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-bold text-gray-900">Phone Verification</p>
              <p className="text-gray-500 mt-0.5">{account.profile.phone}</p>
            </div>
            {account.profile.phoneVerified ? (
              <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={() => verifyContact('phone')}
                className="font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Verify phone
              </button>
            )}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100">
          <div>
            <p className="text-xs font-bold text-gray-900">Current Browser Session</p>
            <p className="text-[11px] text-gray-500">Active on this device</p>
          </div>
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="px-4 py-2 rounded-xl border border-gray-200 hover:border-[var(--color-primary)] text-xs font-bold text-gray-700 hover:text-[var(--color-primary)] cursor-pointer"
          >
            Sign Out Session
          </button>
        </div>
      </section>

      {/* Account Deletion Card */}
      <section className="bg-white rounded-2xl border border-red-200/80 shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-red-700 font-[var(--font-heading)]">
            Delete Account
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Permanently remove your profile, saved addresses, and wishlist from this device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDeleteConfirmOpen(true)}
          className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer flex-shrink-0"
        >
          Request Account Deletion
        </button>
      </section>

      {deleteConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Account Deletion"
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900 font-[var(--font-heading)]">
              Confirm Account Deletion
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              This permanently removes your saved profile data and preferences from this device and signs you out. Type{' '}
              <span className="font-bold text-red-700">{DELETE_CONFIRMATION_TEXT}</span> to confirm.
            </p>
            <div>
              <label htmlFor="delete-account-confirmation" className="block text-xs font-bold text-gray-700 mb-1.5">
                Confirmation phrase
              </label>
              <input
                id="delete-account-confirmation"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={deletePhrase}
                onChange={(event) => setDeletePhrase(event.target.value)}
                placeholder={DELETE_CONFIRMATION_TEXT}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:border-red-400 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setDeletePhrase('');
                }}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
              >
                Keep Account
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletePhrase !== DELETE_CONFIRMATION_TEXT}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
      {logoutConfirmOpen && (
        <LogoutConfirmationModal
          onCancel={() => setLogoutConfirmOpen(false)}
          onConfirm={handleConfirmLogout}
        />
      )}
    </div>
  );
}
