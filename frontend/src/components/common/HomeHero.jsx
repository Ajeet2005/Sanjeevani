import { Link } from 'react-router-dom';

const FAMILY_IMAGE = '/images/home-hero-family.jpg';

const BENEFITS = [
  {
    title: 'Verified marketplace sellers',
    description: 'Browse essentials from verified marketplace sellers.',
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="m9 12.75 2.25 2.25L15 9.75m-3-6.75L5.25 6v5.25c0 4.1 2.85 7.8 6.75 9 3.9-1.2 6.75-4.9 6.75-9V6L12 3.75Z" />,
  },
  {
    title: 'Khalti checkout',
    description: 'Pay securely with Khalti on eligible orders.',
    icon: <><rect x="4" y="6" width="16" height="12" rx="2" strokeWidth={1.8} /><path strokeLinecap="round" strokeWidth={1.8} d="M4 10h16m-12 4h3" /></>,
  },
  {
    title: 'Buy or rent',
    description: 'Shop everyday essentials or browse equipment rentals.',
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9.75 12 4.5l9 5.25M5.25 10.5v8.25h13.5V10.5M9 18.75v-5.25h6v5.25" />,
  },
  {
    title: 'Order support',
    description: 'Get help with orders, delivery, payments and rentals.',
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.5 13.5v-2.25a7.5 7.5 0 0 1 15 0v2.25M4.5 13.5H6a1.5 1.5 0 0 1 1.5 1.5v2.25A1.5 1.5 0 0 1 6 18.75H4.5A1.5 1.5 0 0 1 3 17.25V15a1.5 1.5 0 0 1 1.5-1.5Zm15 0H18a1.5 1.5 0 0 0-1.5 1.5v2.25a1.5 1.5 0 0 0 1.5 1.5h1.5A1.5 1.5 0 0 0 21 17.25V15a1.5 1.5 0 0 0-1.5-1.5Z" />,
  },
];

export default function HomeHero() {
  return (
    <div>
      <section aria-labelledby="home-hero-title" className="relative isolate overflow-hidden border-b border-[#DCE6F7] bg-gradient-to-br from-white via-[#F8FAFF] to-[#EAF1FF]">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] xl:block" aria-hidden="true">
          <img
            src={FAMILY_IMAGE}
            alt="A family enjoying time together at home"
            fetchPriority="high"
            className="h-full w-full object-cover object-[center_40%]"
          />
          <svg className="absolute inset-y-0 -left-px h-full w-32 xl:w-40" viewBox="0 0 160 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0h52c58 150 66 420-8 600H0Z" fill="#F8FAFF" fillOpacity=".98" />
            <path d="M42 0h44c62 165 66 435-10 600H36c74-175 66-445 6-600Z" fill="#DCE8FF" fillOpacity=".55" />
          </svg>
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#F8FAFF]/90 via-[#F8FAFF]/30 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center px-4 py-9 sm:px-6 sm:py-12 xl:min-h-[520px] xl:px-8 xl:py-14">
          <div className="w-full xl:max-w-[48%]">
            <h1 id="home-hero-title" className="font-[var(--font-heading)] text-[1.8rem] font-extrabold leading-[1.08] tracking-tight text-[#111D38] sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
              <span className="block">A healthier everyday</span>
              <span className="block">starts <span className="text-[#1A56DB]">here.</span></span>
            </h1>
            <p className="mt-4 line-clamp-2 max-w-[560px] text-sm leading-6 text-[#4B5A72] sm:text-base sm:leading-7 lg:text-lg">
              Shop trusted healthcare essentials or rent medical equipment.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/medicines" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1A56DB] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1548BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2">
                Explore products
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
              <Link to="/equipment" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 py-2.5 text-sm font-bold text-[#111D38] shadow-xs transition hover:border-[#1A56DB] hover:text-[#1A56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2">
                Explore equipment rentals
              </Link>
            </div>

            <div className="mt-7 overflow-hidden rounded-2xl border border-white/80 bg-white shadow-sm xl:hidden">
              <img src={FAMILY_IMAGE} alt="A family enjoying time together at home" fetchPriority="high" className="h-[220px] w-full object-cover object-[center_40%] sm:h-[300px]" />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Sanjeevani marketplace benefits" className="border-b border-[#E0E7F2] bg-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 divide-y divide-[#E5EAF3] px-4 py-2 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
          {BENEFITS.map((benefit, index) => (
            <article key={benefit.title} className={`flex items-start gap-3 py-4 sm:px-4 lg:px-5 ${index < BENEFITS.length - 1 ? 'lg:border-r lg:border-[#E5EAF3]' : ''}`}>
              <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ECF0FF] text-[#1A56DB]">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">{benefit.icon}</svg>
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1D2A3D]">{benefit.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">{benefit.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}