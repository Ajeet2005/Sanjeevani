/*
 * LoginPage.jsx — Customer Login (/login)
 * Headline: "Healthy Lives. Happier You."
 * Subtitle (italic): "Premium healthcare products, rentals and more."
 */
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import customerLoginImg from '../../assets/images/auth/customer-login.jpg';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email address or phone number and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    login({ identifier: identifier.trim() });
    const redirectTo = location.state?.from || '/';
    navigate(redirectTo, { replace: true });
  };

  return (
    <AuthShell
      image={customerLoginImg}
      imageAlt="Asian mother and child sharing a warm moment"
      headline="Healthy Lives. Happier You."
      subtitle="Premium healthcare products, rentals and more."
      tabs={[
        { label: 'Login', to: '/login', active: true },
        { label: 'Register', to: '/register', active: false },
      ]}
    >
      <div className="mb-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          Welcome Back!
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Sign in to continue your healthcare journey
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
          id="customer-login-id"
          label="Email address or phone number"
          type="text"
          value={identifier}
          onChange={(e) => { setIdentifier(e.target.value); setError(''); }}
          placeholder="Email Address or Phone"
          autoComplete="username"
          icon={AUTH_ICONS.mail}
        />

        <PasswordField
          id="customer-login-password"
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
              setNotice('Password reset flow will send an OTP / reset link once backend auth is connected.');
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

      {/* UI-only Social Login Placeholders */}
      <div className="mt-5">
        <div className="relative flex items-center justify-center my-3">
          <span className="border-t border-gray-200 w-full" />
          <span className="bg-white px-3 text-[11px] text-gray-400 whitespace-nowrap">or continue with</span>
          <span className="border-t border-gray-200 w-full" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setNotice('Google sign-in button (UI preview — OAuth backend integration pending).')}
            className="py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={() => setNotice('Apple sign-in button (UI preview — OAuth backend integration pending).')}
            className="py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
            </svg>
            <span>Apple</span>
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-gray-500 mt-5">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-[var(--color-primary)] hover:underline">
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
