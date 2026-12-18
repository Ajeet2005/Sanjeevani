/*
 * AdminLoginPage.jsx — Admin Login (/admin and /admin/login)
 * Headline: "Manage. Monitor. Improve."
 * Subtitle (italic): "Admin access for a healthier community."
 * Security: Does NOT expose public links or tabs to Admin Registration.
 */
import { useState } from 'react';
import { useAuth } from '../../context/authStore.js';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import adminLoginImg from '../../assets/images/auth/admin-login.jpg';

export default function AdminLoginPage() {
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
      setError('Please enter your administrator email address and password.');
      return;
    }
    setError('');
    setNotice('');
    login({ name: email.trim().split('@')[0], identifier: email.trim(), role: 'admin' });
    navigate(location.state?.from || '/admin/dashboard', { replace: true });
  };

  return (
    <AuthShell
      image={adminLoginImg}
      imageAlt="Healthcare administration workspace with laptop"
      headline="Manage. Monitor. Improve."
      subtitle="Admin access for a healthier community."
      brightTopLeft={true}
    >
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 mb-3">
          Authorized Personnel Only
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
          Admin Login
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Sign in to access the Sanjeevani administration panel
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
          id="admin-login-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
          placeholder="Email Address"
          autoComplete="email"
          icon={AUTH_ICONS.mail}
        />

        <PasswordField
          id="admin-login-password"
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
              setNotice('Admin password recovery must be initiated through an authorized administrator.');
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
    </AuthShell>
  );
}
