/*
 * ForgotPasswordPage.jsx — Customer Forgot Password (/forgot-password)
 * Uses AuthShell with Customer Login photography & Sanjeevani logo.
 * Submitting "Send Reset Link" validates the email and routes to /reset-password.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import customerLoginImg from '../../assets/images/auth/customer-login.jpg';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice('');
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    navigate('/reset-password', { state: { email: trimmed } });
  };

  return (
    <AuthShell
      image={customerLoginImg}
      imageAlt="Asian mother and child sharing a warm moment"
      headline="Healthy Lives. Happier You."
      subtitle="Premium healthcare products, rentals and more."
    >
      <div className="flex flex-col justify-center flex-1">
        {/* Back to Login */}
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[var(--color-primary)] transition-colors mb-5 self-start"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back to Login</span>
        </Link>

        <div className="mb-5">
          <h2 className="text-2xl sm:text-[26px] font-extrabold text-gray-900 font-[var(--font-heading)]">
            Forgot Password?
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs font-medium text-[#1A56DB]" role="status">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <IconInput
            id="forgot-pw-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="Email Address"
            autoComplete="email"
            icon={AUTH_ICONS.mail}
          />

          <button
            type="submit"
            className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
          >
            Send Reset Link
          </button>
        </form>

        <div className="mt-5">
          <div className="relative flex items-center justify-center my-3">
            <span className="border-t border-gray-200 w-full" />
            <span className="bg-white px-3 text-[11px] text-gray-400">or</span>
            <span className="border-t border-gray-200 w-full" />
          </div>

          <button
            type="button"
            onClick={() => setNotice('Google sign-in is coming soon.')}
            className="w-full py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <p className="text-center text-xs text-gray-500 mt-5">
          Remember your password?{' '}
          <Link to="/login" className="font-bold text-[var(--color-primary)] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
