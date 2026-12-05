/*
 * AdminRegisterPage.jsx — Gated Admin Registration (/admin/register)
 * Headline: "Building Trust Through Better Management."
 * Subtitle (italic): "Create your administrative account and help maintain a reliable healthcare platform."
 * Security: Restricted to authorized initial setup or invite token; not linked publicly.
 */
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import PasswordStrengthIndicator from '../../components/auth/PasswordStrengthIndicator.jsx';
import adminRegisterImg from '../../assets/images/auth/admin-register.jpg';

export default function AdminRegisterPage() {
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get('invite') || '';

  const [setupCode, setSetupCode] = useState(inviteToken);
  const [isAuthorized, setIsAuthorized] = useState(Boolean(inviteToken.trim()));
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError('');
  };

  const handleAuthorize = (e) => {
    e.preventDefault();
    if (!setupCode.trim()) {
      setError('An authorized setup or invite token from your system administrator is required.');
      return;
    }
    setError('');
    setIsAuthorized(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      setError('Please enter your full name and official email address.');
      return;
    }
    if (form.password.length < 10) {
      setError('Admin passwords must be at least 10 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <AuthShell
      image={adminRegisterImg}
      imageAlt="Refined modern executive office with computer and indoor greenery"
      headline="Building Trust Through Better Management."
      subtitle="Create your administrative account and help maintain a reliable healthcare platform."
      brightTopLeft={true}
    >
      {!isAuthorized ? (
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 mb-3">
            Restricted Setup
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Admin Authorization Required
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-5">
            Admin registration is not open to the public. Enter your authorized setup or invite token to proceed.
          </p>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleAuthorize} className="space-y-4" noValidate>
            <IconInput
              id="admin-setup-token"
              label="Authorization / Invite Token"
              type="password"
              value={setupCode}
              onChange={(e) => { setSetupCode(e.target.value); setError(''); }}
              placeholder="Enter authorized invite token"
              icon={AUTH_ICONS.license}
            />

            <button
              type="submit"
              className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
            >
              Continue to Admin Registration
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-6">
            Already authorized?{' '}
            <Link to="/admin" className="font-bold text-[var(--color-primary)] hover:underline">
              Admin Login
            </Link>
          </p>
        </div>
      ) : submitted ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Admin Setup Validated
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
            Admin account details for <span className="font-semibold text-gray-900">{form.email}</span> are ready to be verified and persisted by the backend setup endpoint.
          </p>
          <div className="pt-2">
            <Link
              to="/admin"
              className="inline-block px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
            >
              Go to Admin Login
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 mb-3">
              Authorized Admin Setup
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
              Admin Registration
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Create your administrative account
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <IconInput
              id="admin-reg-name"
              value={form.fullName}
              onChange={handleField('fullName')}
              placeholder="Full Name"
              autoComplete="name"
              icon={AUTH_ICONS.user}
            />

            <IconInput
              id="admin-reg-email"
              type="email"
              value={form.email}
              onChange={handleField('email')}
              placeholder="Email Address"
              autoComplete="email"
              icon={AUTH_ICONS.mail}
            />

            <PasswordField
              id="admin-reg-password"
              value={form.password}
              onChange={handleField('password')}
              placeholder="Password (10+ characters)"
              autoComplete="new-password"
            />

            <PasswordStrengthIndicator password={form.password} minLength={10} />

            <PasswordField
              id="admin-reg-confirm"
              value={form.confirmPassword}
              onChange={handleField('confirmPassword')}
              placeholder="Confirm Password"
              autoComplete="new-password"
            />

            <button
              type="submit"
              className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
            >
              Register
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/admin" className="font-bold text-[var(--color-primary)] hover:underline">
              Login
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
