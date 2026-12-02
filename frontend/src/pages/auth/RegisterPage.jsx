/*
 * RegisterPage.jsx — Customer Registration Page (/register)
 * Strictly customer-only registration flow matching Sanjeevani's Everyday Care design:
 * - Official transparent SanjeevaniLogo + "Back to shop" header
 * - Left showcase panel: realistic care photo + sky-blue editorial card
 * - Right form: Full name, Email address, Mobile number, Password with Show/Hide toggle,
 *   real-time Password Strength Indicator, Terms checkbox, and Create account CTA
 */
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import SanjeevaniLogo from '../../components/common/SanjeevaniLogo.jsx';
import registerCarePhoto from '../../assets/images/auth/register_care_photo.png';

function evaluatePasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', barColor: 'bg-gray-200', textColor: 'text-gray-400' };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600' },
    { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600' },
    { label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600' },
    { label: 'Good', barColor: 'bg-teal-500', textColor: 'text-teal-600' },
    { label: 'Strong', barColor: 'bg-emerald-600', textColor: 'text-emerald-600' },
  ];

  return { score, ...levels[score] };
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const strength = useMemo(() => evaluatePasswordStrength(form.password), [form.password]);

  const handleChange = (field) => (e) => {
    const value = field === 'agreeTerms' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim()) {
      setError('Please fill in your full name, email address, and mobile number.');
      return;
    }
    const hasLetterAndNumber = /[A-Za-z]/.test(form.password) && /\d/.test(form.password);
    if (form.password.length < 8 || !hasLetterAndNumber) {
      setError('Password must be at least 8 characters and include both a letter and a number.');
      return;
    }
    if (!form.agreeTerms) {
      setError('Please agree to the Terms of use and Privacy policy to continue.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#EFF5FF] flex flex-col justify-between px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
      {/* ─── Top Bar: Official Transparent Logo & Back to Shop ─── */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between mb-5 sm:mb-7">
        <Link to="/" aria-label="Sanjeevani — Home" className="inline-flex items-center">
          <SanjeevaniLogo className="h-10 sm:h-12 w-auto" />
        </Link>
        <Link
          to="/"
          className="text-xs sm:text-sm font-semibold text-[#1A56DB] hover:text-[#1548BE] inline-flex items-center gap-1.5 transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>Back to shop</span>
        </Link>
      </header>

      {/* ─── Main Split Registration Card ─── */}
      <main className="max-w-5xl w-full mx-auto my-auto">
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(15,23,42,0.08)] border border-blue-100/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Photo + Sky-Blue Everyday Care Card */}
          <div className="lg:col-span-5 bg-[#BCE3FF] flex flex-col">
            <div className="h-52 sm:h-64 lg:h-[260px] w-full overflow-hidden">
              <img
                src={registerCarePhoto}
                alt="Everyday medicines, thermometer, and healthcare bag"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A56DB]">
                  Made for your everyday
                </p>
                <h2 className="text-2xl sm:text-[1.75rem] font-extrabold text-[#0F2347] font-[var(--font-heading)] leading-tight mt-2">
                  A little care.
                  <br />
                  A better every day.
                </h2>
                <p className="text-xs sm:text-sm text-[#1E3A5F]/85 mt-3 leading-relaxed">
                  Medicines, health essentials and more. Together in your Sanjeevani account.
                </p>
              </div>

              <div className="mt-7 bg-white rounded-xl px-4 py-3 shadow-xs">
                <p className="text-[11px] sm:text-xs font-semibold text-[#1A56DB]">
                  Your orders. Your prescriptions. One place.
                </p>
              </div>
            </div>
          </div>

          {/* Right Panel: Customer Registration Form */}
          <div className="lg:col-span-7 bg-white p-7 sm:p-10 lg:px-12 lg:py-10 flex flex-col justify-center">
            {submitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto text-2xl font-bold">
                  ✓
                </div>
                <h1 className="text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
                  Welcome to Sanjeevani, {form.fullName.split(' ')[0]}!
                </h1>
                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                  Your customer account for <span className="font-semibold text-gray-700">{form.email}</span> is ready.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/"
                    className="px-6 py-2.5 bg-[#1A56DB] hover:bg-[#1548BE] text-white text-sm font-bold rounded-xl shadow-xs transition-colors"
                  >
                    Start Shopping
                  </Link>
                  <Link
                    to="/login"
                    className="px-6 py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1A56DB] text-sm font-bold rounded-xl transition-colors"
                  >
                    Go to Log in
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A56DB]">
                    Your Sanjeevani Account
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2347] font-[var(--font-heading)] mt-1">
                    A healthier start.
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Create an account for your everyday healthcare.
                  </p>
                </div>

                {error && (
                  <div
                    className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Full name */}
                  <div>
                    <label htmlFor="reg-fullname" className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Full name
                    </label>
                    <input
                      id="reg-fullname"
                      type="text"
                      autoComplete="name"
                      placeholder="Anisha Shrestha"
                      value={form.fullName}
                      onChange={handleChange('fullName')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100 transition-all"
                      required
                    />
                  </div>

                  {/* Email address */}
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Email address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      placeholder="anisha.shrestha@email.com"
                      value={form.email}
                      onChange={handleChange('email')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100 transition-all"
                      required
                    />
                  </div>

                  {/* Mobile number */}
                  <div>
                    <label htmlFor="reg-mobile" className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Mobile number
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+977 9841 234 567"
                      value={form.mobile}
                      onChange={handleChange('mobile')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100 transition-all"
                      required
                    />
                  </div>

                  {/* Create password with Show/Hide & Strength Indicator */}
                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Create password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="••••••••••••"
                        value={form.password}
                        onChange={handleChange('password')}
                        className="w-full pl-3.5 pr-20 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#1A56DB] focus:ring-2 focus:ring-blue-100 transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] hover:text-[#1548BE] cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )}
                        <span>{showPassword ? 'Hide' : 'Show'}</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-[#1A56DB] mt-1.5">
                      8+ characters, with a number and a letter.
                    </p>

                    {/* Password Strength Indicator */}
                    {form.password && (
                      <div className="mt-2" aria-live="polite">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-1.5 rounded-full transition-colors duration-200 ${
                                strength.score >= step ? strength.barColor : 'bg-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className={`text-[11px] font-semibold mt-1 ${strength.textColor}`}>
                          Password strength: {strength.label}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Terms checkbox */}
                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.agreeTerms}
                      onChange={handleChange('agreeTerms')}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300 accent-[#1A56DB] cursor-pointer"
                    />
                    <span className="text-xs text-gray-600">
                      I agree to the{' '}
                      <Link to="/register" className="text-[#1A56DB] hover:underline font-medium">
                        Terms of use
                      </Link>{' '}
                      and{' '}
                      <Link to="/register" className="text-[#1A56DB] hover:underline font-medium">
                        Privacy policy
                      </Link>
                      .
                    </span>
                  </label>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1A56DB] hover:bg-[#1548BE] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer mt-2"
                  >
                    Create account
                  </button>
                </form>

                <p className="text-center text-xs text-gray-500 mt-5">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-[#1A56DB] hover:underline">
                    Log in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </main>

      {/* ─── Bottom Strip ─── */}
      <footer className="max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500 mt-6">
        <span className="tracking-wider font-medium uppercase">05 / Everyday Essentials</span>
        <div className="flex items-center gap-4">
          <Link to="/blog" className="hover:text-gray-800 transition-colors">Help centre</Link>
          <span>·</span>
          <Link to="/register" className="hover:text-gray-800 transition-colors">Privacy</Link>
          <span>·</span>
          <Link to="/register" className="hover:text-gray-800 transition-colors">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
