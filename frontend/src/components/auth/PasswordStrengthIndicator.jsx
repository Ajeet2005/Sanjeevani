/*
 * PasswordStrengthIndicator.jsx — Non-expanding password strength bar + floating popover
 * Renders a thin 4-segment bar along the bottom edge of the input and a floating rule
 * checklist popover while focused, so registration cards never resize or jump.
 */

const STRENGTH_LEVELS = [
  { label: 'Weak', barColor: 'bg-red-500', textColor: 'text-red-600' },
  { label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600' },
  { label: 'Good', barColor: 'bg-[var(--color-primary)]', textColor: 'text-[var(--color-primary)]' },
  { label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600' },
];

export default function PasswordStrengthIndicator({ password = '', minLength = 8, focused = false }) {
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
    <>
      {/* Thin 4-segment bar integrated along the input bottom edge (zero height impact) */}
      <div
        className="absolute left-3 right-3 bottom-0 grid grid-cols-4 gap-1 pointer-events-none"
        aria-hidden="true"
      >
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-[3px] rounded-full transition-colors duration-200 ${
              idx < activeBars ? level.barColor : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Floating rule checklist popover while typing/focused (zero card expansion) */}
      {focused && (
        <div
          className="absolute left-0 top-full mt-1.5 min-w-[240px] w-full z-30 bg-white rounded-xl border border-gray-200 shadow-lg p-3 pointer-events-none"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="text-gray-500 font-medium">Password strength</span>
            <span className={`font-bold ${level.textColor}`}>{level.label}</span>
          </div>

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
      )}
    </>
  );
}
