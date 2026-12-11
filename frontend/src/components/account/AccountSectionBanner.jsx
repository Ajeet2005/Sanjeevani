export default function AccountSectionBanner({ title, description, image }) {
  return (
    <section className="relative h-[180px] overflow-hidden rounded-3xl border border-blue-100 shadow-sm bg-[#DCEBFF]">
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#EFF6FF]/95 via-[#EFF6FF]/75 to-[#EFF6FF]/10" aria-hidden="true" />
      <div className="relative z-10 flex h-full items-center px-5 sm:px-8">
        <div className="max-w-[78%] sm:max-w-xl">
          <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Your account
          </p>
          <h1 className="mt-1 text-xl sm:text-[28px] font-extrabold text-[#0C2D7F] font-[var(--font-heading)]">
            {title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-700">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
