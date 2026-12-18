/*
 * VendorLoginPage.jsx — Vendor Login (/vendor and /vendor/login)
 * Headline: "Partner for Better Healthcare."
 * Subtitle (italic): "Grow your business with us."
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import vendorLoginImg from '../../assets/images/auth/vendor-login.jpg';
import { useAuth } from '../../context/authStore.js';

export default function VendorLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice('');
    if (!email.trim() || !password) {
      setError('Please enter your vendor email address and password.');
      return;
    }
    setError('');
    setNotice('');
    login({ name: email.trim().split('@')[0], identifier: email.trim(), role: 'vendor' });
    navigate(location.state?.from || '/vendor/dashboard', { replace: true });
  };

  return (
    <AuthShell
      image={vendorLoginImg}
      imageAlt="Professional Asian pharmacist in a modern pharmacy"
      headline="Partner for Better Healthcare."
      subtitle="Grow your business with us."
      brightTopLeft={true}
      tabs={[
        { label: 'Login', to: '/vendor', active: true },
        { label: 'Register', to: '/vendor/register', active: false },
      ]}
    >
      <div className="mb-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          Vendor Login
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Access your vendor dashboard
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
          id="vendor-login-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
          placeholder="Email Address"
          autoComplete="email"
          icon={AUTH_ICONS.mail}
        />

        <PasswordField
          id="vendor-login-password"
          label="Password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(''); }}
          placeholder="Password"
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="inline-flex items-center gap-2 text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 accent-[var(--color-primary)] cursor-pointer"
            />
            <span>Remember me</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setError('');
              setNotice('Vendor password reset instructions will be sent once backend auth is connected.');
            }}
            className="font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
        >
          Login
        </button>
      </form>

      <p className="text-center text-xs text-gray-500 mt-6">
        Don&apos;t have an account?{' '}
        <Link to="/vendor/register" className="font-bold text-[var(--color-primary)] hover:underline">
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
