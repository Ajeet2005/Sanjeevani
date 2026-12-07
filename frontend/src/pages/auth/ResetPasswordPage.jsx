/*
 * ResetPasswordPage.jsx — Customer Set New Password (/reset-password)
 * Uses AuthShell with softly blurred family backdrop & bright top-left logo support.
 * Right panel matches reference: centered blue checkmark badge above "Set New Password",
 * New Password (with non-expanding strength indicator), Confirm New Password, and Reset Password.
 */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { PasswordField } from '../../components/auth/AuthFields.jsx';
import customerRegisterImg from '../../assets/images/auth/customer-register.jpg';

export default function ResetPasswordPage() {
  const location = useLocation();
  const resetEmail = location.state?.email || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [resetDone, setResetDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setResetDone(true);
  };

  return (
    <AuthShell
      image={customerRegisterImg}
      imageAlt="Happy Asian family smiling together in a bright home"
      headline="Your Health, Our Priority."
      subtitle="Join Sanjeevani for a healthier tomorrow."
      brightTopLeft={true}
    >
      <div className="flex flex-col justify-center flex-1">
        {resetDone ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto">
              <div className="w-11 h-11 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center shadow-sm">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
              Password Updated!
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
              Your new password has been set{resetEmail ? ` for ${resetEmail}` : ''}. You can now sign in to your Sanjeevani account.
            </p>
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-colors"
              >
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Centered Blue Checkmark Halo Icon (Image 4 reference) */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3.5">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center shadow-xs">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.6} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl sm:text-[26px] font-extrabold text-gray-900 font-[var(--font-heading)]">
                Set New Password
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                Your link is verified. Please create a new password to continue.
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <PasswordField
                id="reset-new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="New Password"
                autoComplete="new-password"
                strengthMinLength={8}
              />

              <PasswordField
                id="reset-confirm-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Confirm New Password"
                autoComplete="new-password"
              />

              <button
                type="submit"
                className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
              >
                Reset Password
              </button>
            </form>

            <p className="text-center text-xs text-gray-500 mt-5">
              <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
                Back to Login
              </Link>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
}
