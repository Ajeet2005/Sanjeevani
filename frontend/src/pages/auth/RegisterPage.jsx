/*
 * RegisterPage.jsx — Customer Registration (/register)
 * Headline: "Your Health, Our Priority."
 * Subtitle (italic): "Join Sanjeevani for a healthier tomorrow."
 * Includes interactive OTP verification UI step after form validation.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import customerRegisterImg from '../../assets/images/auth/customer-register.jpg';
import { DEMO_OTP, DEMO_OTP_LIFETIME_MS, DEMO_OTP_MAX_ATTEMPTS, isDemoOtpExpired, isDemoOtpValid } from '../../utils/demoOtp.js';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [step, setStep] = useState('form'); // 'form' | 'otp' | 'verified'
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [otpSentAt, setOtpSentAt] = useState(null);
  const [otpNow, setOtpNow] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [otpNotice, setOtpNotice] = useState('');

  useEffect(() => {
    if (step !== 'otp') return undefined;
    const timer = window.setInterval(() => setOtpNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const handleField = (key) => (e) => {
    const val = key === 'agreeTerms' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
    if (error) setError('');
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please fill in your full name, email address, and phone number.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.agreeTerms) {
      setError('Please agree to the Terms and Conditions to continue.');
      return;
    }
    setError('');
    const sentAt = Date.now();
    setOtpSentAt(sentAt);
    setOtpNow(sentAt);
    setOtpAttempts(0);
    setOtpNotice('');
    setStep('otp');
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification OTP.');
      return;
    }
    if (isDemoOtpExpired(otpSentAt, otpNow)) {
      setError('This demo OTP has expired. Resend a code to try again.');
      return;
    }
    if (otpAttempts >= DEMO_OTP_MAX_ATTEMPTS) {
      setError('Too many incorrect attempts. Resend a new demo code to continue.');
      return;
    }
    if (!isDemoOtpValid(otp, otpSentAt, otpNow)) {
      const attempts = otpAttempts + 1;
      setOtpAttempts(attempts);
      setError(attempts >= DEMO_OTP_MAX_ATTEMPTS
        ? 'Too many incorrect attempts. Resend a new demo code to continue.'
        : `That code is incorrect. ${DEMO_OTP_MAX_ATTEMPTS - attempts} attempts remaining.`);
      return;
    }
    setError('');
    setStep('verified');
  };

  const handleResendOtp = () => {
    const sentAt = Date.now();
    setOtpSentAt(sentAt);
    setOtpNow(sentAt);
    setOtpAttempts(0);
    setOtp('');
    setError('');
    setOtpNotice('A new demo OTP is ready.');
  };

  const otpExpired = isDemoOtpExpired(otpSentAt, otpNow);
  const otpSecondsRemaining = Math.max(0, Math.ceil((otpSentAt + DEMO_OTP_LIFETIME_MS - otpNow) / 1000));

  return (
    <AuthShell
      image={customerRegisterImg}
      imageAlt="Happy Asian family together in a bright home"
      headline="Your Health, Our Priority."
      subtitle="Join Sanjeevani for a healthier tomorrow."
      tabs={[
        { label: 'Login', to: '/login', active: false },
        { label: 'Register', to: '/register', active: true },
      ]}
    >
      {step === 'verified' ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Phone Verified!
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
            Registration &amp; OTP verification UI completed for{' '}
            <span className="font-semibold text-gray-900">{form.phone}</span>. Connect the backend customer registration API to persist accounts.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/login"
              className="px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
            >
              Proceed to Login
            </Link>
          </div>
        </div>
      ) : step === 'otp' ? (
        <div>
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
              Verify Your Phone Number
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Enter the demo OTP for <span className="font-semibold text-gray-800">{form.phone}</span>
            </p>
          </div>

          <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3 text-xs text-blue-900">
            Demo code: <span className="font-extrabold tracking-wider">{DEMO_OTP}</span>
            <span className="ml-1">· {otpExpired ? 'Expired' : `Expires in ${Math.floor(otpSecondsRemaining / 60)}:${String(otpSecondsRemaining % 60).padStart(2, '0')}`}</span>
          </div>

          {otpNotice && <p role="status" className="mb-3 text-xs font-semibold text-emerald-700">{otpNotice}</p>}

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleOtpSubmit} className="space-y-4" noValidate>
            <IconInput
              id="customer-otp"
              label="6-Digit OTP Code"
              type="text"
              value={otp}
              onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
              placeholder="Enter 6-digit code"
              autoComplete="one-time-code"
              icon={AUTH_ICONS.phone}
            />

            <button
              type="submit"
              disabled={otpExpired || otpAttempts >= DEMO_OTP_MAX_ATTEMPTS}
              className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              Verify &amp; Complete Registration
            </button>

            <button type="button" onClick={handleResendOtp} className="w-full py-2 text-xs font-bold text-[var(--color-primary)] hover:underline">
              Resend OTP
            </button>

            <button
              type="button"
              onClick={() => { setStep('form'); setError(''); setOtpNotice(''); }}
              className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              ← Edit registration details
            </button>
          </form>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
              Create Your Account
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Start your journey with Sanjeevani
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
            <IconInput
              id="customer-reg-name"
              value={form.fullName}
              onChange={handleField('fullName')}
              placeholder="Full Name"
              autoComplete="name"
              icon={AUTH_ICONS.user}
            />

            <IconInput
              id="customer-reg-email"
              type="email"
              value={form.email}
              onChange={handleField('email')}
              placeholder="Email Address"
              autoComplete="email"
              icon={AUTH_ICONS.mail}
            />

            <IconInput
              id="customer-reg-phone"
              type="tel"
              value={form.phone}
              onChange={handleField('phone')}
              placeholder="Phone Number (+977)"
              autoComplete="tel"
              icon={AUTH_ICONS.phone}
            />

            <PasswordField
              id="customer-reg-password"
              value={form.password}
              onChange={handleField('password')}
              placeholder="Password (8+ characters)"
              autoComplete="new-password"
              strengthMinLength={8}
            />

            <PasswordField
              id="customer-reg-confirm"
              value={form.confirmPassword}
              onChange={handleField('confirmPassword')}
              placeholder="Confirm Password"
              autoComplete="new-password"
            />

            <label className="flex items-start gap-2 pt-0.5 text-xs text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.agreeTerms}
                onChange={handleField('agreeTerms')}
                className="mt-0.5 w-4 h-4 rounded border-gray-300 accent-[var(--color-primary)] cursor-pointer"
              />
              <span>
                I agree to the{' '}
                <Link to="/register" className="font-semibold text-[var(--color-primary)] hover:underline">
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
            <Link to="/login" className="font-bold text-[var(--color-primary)] hover:underline">
              Login
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
