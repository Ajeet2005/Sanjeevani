/*
 * LoginModal.jsx — Blurred-backdrop in-page Auth Modal
 * Triggered when an unauthenticated user clicks Add to Cart.
 * - Shows ONLY the Login interface ("Sign in to Continue") by default (no tabs).
 * - Clicking "Don't have an account? Register" switches to ONLY the Register interface.
 * - Keeps the underlying page visible & blurred, omits the Sanjeevani logo on the
 *   photo panel, and completes the pending Add to Cart upon sign-in/registration.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/authStore.js';
import { IconInput, PasswordField, AUTH_ICONS } from './AuthFields.jsx';
import { MOTION_EASE } from '../motion/motionConfig.js';
import customerLoginImg from '../../assets/images/auth/customer-login.jpg';
import customerRegisterImg from '../../assets/images/auth/customer-register.jpg';

export default function LoginModal() {
  const { authModalOpen, authModalMode, setAuthModalMode, closeAuthModal, login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!authModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [authModalOpen, closeAuthModal]);

  const isLogin = authModalMode === 'login';
  const heroImage = isLogin ? customerLoginImg : customerRegisterImg;
  const heroAlt = isLogin
    ? 'Asian mother and child sharing a warm moment'
    : 'Happy Asian family together in a bright home';
  const headline = isLogin ? 'Healthy Lives. Happier You.' : 'Your Health, Our Priority.';
  const subtitle = isLogin
    ? 'Premium healthcare products, rentals and more.'
    : 'Join Sanjeevani for a healthier tomorrow.';

  const switchMode = (nextMode) => {
    setError('');
    setNotice('');
    setAuthModalMode(nextMode);
  };

  const handleLoginSubmit = (e) => {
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
  };

  const handleRegField = (key) => (e) => {
    const val = key === 'agreeTerms' ? e.target.checked : e.target.value;
    setRegForm((prev) => ({ ...prev, [key]: val }));
    if (error) setError('');
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setNotice('');
    if (!regForm.fullName.trim() || !regForm.email.trim() || !regForm.phone.trim()) {
      setError('Please fill in your full name, email address, and phone number.');
      return;
    }
    if (regForm.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!regForm.agreeTerms) {
      setError('Please agree to the Terms and Conditions to continue.');
      return;
    }
    setError('');
    login({ name: regForm.fullName.trim(), identifier: regForm.email.trim() });
  };

  return (
    <AnimatePresence>
    {authModalOpen && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: MOTION_EASE }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/25 backdrop-blur-[4px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isLogin ? 'Sign in to Continue' : 'Create Your Account'}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.26, ease: MOTION_EASE }}
        className="relative w-full max-w-[980px] bg-white rounded-3xl shadow-[0_28px_80px_rgba(8,31,95,0.28)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 my-auto"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 flex items-center justify-center transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Left Photographic Panel (no Sanjeevani logo) */}
        <div className="lg:col-span-6 relative min-h-[220px] sm:min-h-[260px] lg:min-h-[520px] flex flex-col justify-end p-6 sm:p-8 lg:p-10 overflow-hidden bg-[#081F5F]">
          <img
            src={heroImage}
            alt={heroAlt}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,31,95,0.05) 0%, rgba(8,31,95,0.12) 45%, rgba(8,31,95,0.84) 100%)',
            }}
          />

          <div className="relative z-10 max-w-md">
            <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold text-white font-[var(--font-heading)] leading-tight tracking-tight drop-shadow-sm">
              {headline}
            </h2>
            <p className="text-sm sm:text-base text-blue-100/95 italic mt-2 leading-relaxed drop-shadow-xs">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right Form Panel (strictly single interface: Login OR Register, no tabs) */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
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

          {isLogin ? (
            <>
              <div className="mb-5">
                <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Sign in to Continue
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Sign in to continue your healthcare journey
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                <IconInput
                  id="modal-login-id"
                  label="Email address or phone number"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  placeholder="Email Address or Phone"
                  autoComplete="username"
                  icon={AUTH_ICONS.mail}
                />

                <PasswordField
                  id="modal-login-password"
                  label="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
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
                  <Link
                    to="/forgot-password"
                    onClick={closeAuthModal}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
                >
                  Login
                </button>
              </form>

              <div className="mt-5">
                <div className="relative flex items-center justify-center my-3">
                  <span className="border-t border-gray-200 w-full" />
                  <span className="bg-white px-3 text-[11px] text-gray-400 whitespace-nowrap">or continue with</span>
                  <span className="border-t border-gray-200 w-full" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNotice('Google sign-in is coming soon.')}
                    className="py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotice('Apple sign-in is coming soon.')}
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
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  Register
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="mb-4">
                <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Create Your Account
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Start your journey with Sanjeevani
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3" noValidate>
                <IconInput
                  id="modal-reg-name"
                  value={regForm.fullName}
                  onChange={handleRegField('fullName')}
                  placeholder="Full Name"
                  autoComplete="name"
                  icon={AUTH_ICONS.user}
                />

                <IconInput
                  id="modal-reg-email"
                  type="email"
                  value={regForm.email}
                  onChange={handleRegField('email')}
                  placeholder="Email Address"
                  autoComplete="email"
                  icon={AUTH_ICONS.mail}
                />

                <IconInput
                  id="modal-reg-phone"
                  type="tel"
                  value={regForm.phone}
                  onChange={handleRegField('phone')}
                  placeholder="Phone Number (+977)"
                  autoComplete="tel"
                  icon={AUTH_ICONS.phone}
                />

                <PasswordField
                  id="modal-reg-password"
                  value={regForm.password}
                  onChange={handleRegField('password')}
                  placeholder="Password (8+ characters)"
                  autoComplete="new-password"
                  strengthMinLength={8}
                />

                <PasswordField
                  id="modal-reg-confirm"
                  value={regForm.confirmPassword}
                  onChange={handleRegField('confirmPassword')}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                />

                <label className="flex items-start gap-2 pt-0.5 text-xs text-gray-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regForm.agreeTerms}
                    onChange={handleRegField('agreeTerms')}
                    className="mt-0.5 w-4 h-4 rounded border-gray-300 accent-[var(--color-primary)] cursor-pointer"
                  />
                  <span>
                    I agree to the{' '}
                    <Link
                      to="/register"
                      onClick={closeAuthModal}
                      className="font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      Terms and Conditions
                    </Link>
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
                >
                  Register
                </button>
              </form>

              <p className="text-center text-xs text-gray-500 mt-4">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  Login
                </button>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>
  );
}
