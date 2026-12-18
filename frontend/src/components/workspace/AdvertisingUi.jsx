export function StatusPill({ status }) {
  const tone = /active|approved|paid|settled/i.test(status)
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
    : /rejected|cancelled|expired|failed|refund/i.test(status)
      ? 'bg-rose-50 text-rose-700 ring-rose-600/15'
      : /pending|scheduled|paused/i.test(status)
        ? 'bg-amber-50 text-amber-700 ring-amber-600/15'
        : 'bg-slate-100 text-slate-600 ring-slate-500/10';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${tone}`}>{status || 'Unknown'}</span>;
}

export function DemoModeNotice({ children }) {
  return (
    <aside className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950" role="note">
      <strong>Demo mode —</strong> {children || 'campaigns are saved in this browser only. Payments and permissions are simulated, not real Khalti transactions or server security.'}
    </aside>
  );
}

export function StatCard({ label, value, caption, tone = 'text-[#1A56DB]' }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-2 font-[var(--font-heading)] text-2xl font-extrabold tabular-nums ${tone}`}>{value}</p>
      {caption && <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">{caption}</p>}
    </article>
  );
}

export function Panel({ title, description, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
        <div>
          <h2 className="font-[var(--font-heading)] text-base font-extrabold text-[#0C2D7F] dark:text-white">{title}</h2>
          {description && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 py-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
      <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
