/*
 * VendorRegisterPage.jsx — Vendor Registration (/vendor/register)
 * Headline: "Grow Your Healthcare Business."
 * Subtitle (italic): "Become a verified vendor on Sanjeevani."
 * Follows Sanjeevani's vendor verification and admin approval workflow.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../../components/auth/AuthShell.jsx';
import { IconInput, PasswordField, AUTH_ICONS } from '../../components/auth/AuthFields.jsx';
import PasswordStrengthIndicator from '../../components/auth/PasswordStrengthIndicator.jsx';
import vendorRegisterImg from '../../assets/images/auth/vendor-register.jpg';

const BUSINESS_TYPES = [
  'Licensed Pharmacy',
  'Medical Equipment Supplier',
  'Pharmacy & Equipment Partner',
];

export default function VendorRegisterPage() {
  const [form, setForm] = useState({
    businessName: '',
    businessType: '',
    licenseNumber: '',
    panNumber: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !form.businessName.trim() ||
      !form.businessType ||
      !form.licenseNumber.trim() ||
      !form.panNumber.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      setError('Please complete all business, license, PAN, and contact fields.');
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
    setError('');
    setSubmitted(true);
  };

  return (
    <AuthShell
      image={vendorRegisterImg}
      imageAlt="Medical equipment showroom featuring a wheelchair"
      headline="Grow Your Healthcare Business."
      subtitle="Become a verified vendor on Sanjeevani."
      brightTopLeft={true}
      tabs={[
        { label: 'Login', to: '/vendor', active: false },
        { label: 'Register', to: '/vendor/register', active: true },
      ]}
    >
      {submitted ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[var(--color-primary)] border border-blue-200 flex items-center justify-center mx-auto text-xl font-bold">
            🛡️
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
            Application Submitted for Review
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
            <span className="font-semibold text-gray-900">{form.businessName}</span> (License:{' '}
            <span className="font-mono">{form.licenseNumber}</span>, PAN:{' '}
            <span className="font-mono">{form.panNumber}</span>) is queued for Sanjeevani Admin verification once backend submission is connected.
          </p>
          <div className="pt-2">
            <Link
              to="/vendor"
              className="inline-block px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl transition-colors"
            >
              Back to Vendor Login
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-[var(--font-heading)]">
              Vendor Registration
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Register as a verified healthcare supplier
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <IconInput
              id="vendor-reg-business"
              value={form.businessName}
              onChange={handleField('businessName')}
              placeholder="Business Name"
              autoComplete="organization"
              icon={AUTH_ICONS.building}
            />

            <div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  {AUTH_ICONS.building}
                </span>
                <select
                  id="vendor-reg-type"
                  value={form.businessType}
                  onChange={handleField('businessType')}
                  aria-label="Business Type"
                  required
                  className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:bg-white focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
                >
                  <option value="">Select Business Type</option>
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <IconInput
                id="vendor-reg-license"
                value={form.licenseNumber}
                onChange={handleField('licenseNumber')}
                placeholder="License Number"
                icon={AUTH_ICONS.license}
              />
              <IconInput
                id="vendor-reg-pan"
                value={form.panNumber}
                onChange={handleField('panNumber')}
                placeholder="PAN Number"
                icon={AUTH_ICONS.tax}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <IconInput
                id="vendor-reg-email"
                type="email"
                value={form.email}
                onChange={handleField('email')}
                placeholder="Email Address"
                autoComplete="email"
                icon={AUTH_ICONS.mail}
              />
              <IconInput
                id="vendor-reg-phone"
                type="tel"
                value={form.phone}
                onChange={handleField('phone')}
                placeholder="Phone Number"
                autoComplete="tel"
                icon={AUTH_ICONS.phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <PasswordField
                id="vendor-reg-password"
                value={form.password}
                onChange={handleField('password')}
                placeholder="Password"
                autoComplete="new-password"
              />
              <PasswordField
                id="vendor-reg-confirm"
                value={form.confirmPassword}
                onChange={handleField('confirmPassword')}
                placeholder="Confirm Password"
                autoComplete="new-password"
              />
            </div>

            <PasswordStrengthIndicator password={form.password} minLength={8} />

            <p className="text-[11px] text-gray-500">
              All vendor accounts require DDA / business license verification and Admin approval before listing products.
            </p>

            <button
              type="submit"
              className="w-full py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-600)] text-white font-bold text-sm rounded-xl shadow-sm transition-all active:scale-[0.99] cursor-pointer"
            >
              Register
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/vendor" className="font-bold text-[var(--color-primary)] hover:underline">
              Login
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
