/*
 * PasswordStrengthIndicator.jsx — Visual password strength meter & live rule checklist
 * Used on Customer (/register), Vendor (/vendor/register), and Admin (/admin/register) forms.
 */

const STRENGTH_LEVELS = [
  { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600' },
  { label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600' },
  { label: 'Good', barColor: 'bg-[var(--color-primary)]', textColor: 'text-[var(--color-primary)]' },
  { label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600' },
];

export default function PasswordStrengthIndicator({ password = '', minLength = 8 }) {
  if (!password) return null;

  const checks = [
    { id: 'length', label: `${minLength}+ characters`, passed: password.length >= minLength },
    { id: 'case', label: 'Upper & lowercase', passed: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { id: 'number', label: 'Includes a number', passed: /\d/.test(password) },
    { id: 'symbol', label: 'Special character', passed: /[^A-Za-z0-9]/.test(password) },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const activeBars = Math.max(1, passedCount);
  const level = STRENGTH_LEVELS[activeBars - 1];

  return (
    <div className="pt-1 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-gray-500 font-medium">Password strength</span>
        <span className={`font-bold ${level.textColor}`}>{level.label}</span>
      </div>

      {/* 4-segment strength bar */}
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              idx < activeBars ? level.barColor : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Compact rule checklist */}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
        {checks.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-center gap-1.5 transition-colors ${
              rule.passed ? 'text-emerald-600 font-medium' : 'text-gray-400'
            }`}
          >
            {rule.passed ? (
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 mx-1 flex-shrink-0" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
