import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { MOTION_EASE, MOTION_SPRING } from '../motion/motionConfig.js';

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
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  return (
    <div>
      <section
        ref={heroRef}
        aria-labelledby="home-hero-title"
        className="relative isolate w-full overflow-hidden border-b border-[#DCE6F7] bg-gradient-to-br from-white via-[#F6F9FF] to-[#E8F0FF]"
      >
        {/* Subtle ambient glow accents */}
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#1A56DB]/8 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-[32%] h-56 w-56 rounded-full bg-blue-300/15 blur-3xl"
          aria-hidden="true"
        />

        {/* Right full-bleed photo with smooth curved transition and scroll parallax */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] overflow-hidden lg:block"
          aria-hidden="true"
        >
          <motion.img
            src={FAMILY_IMAGE}
            alt="A family enjoying time together at home"
            fetchPriority="high"
            initial={{ scale: 1.08, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ y: photoY, scale: photoScale }}
            transition={{ duration: 0.9, ease: MOTION_EASE }}
            className="h-full w-full object-cover object-[center_26%]"
          />
          <svg
            className="absolute inset-y-0 -left-px h-full w-28 lg:w-36 xl:w-44"
            viewBox="0 0 160 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 0h52c58 150 66 420-8 600H0Z" fill="#F8FAFF" fillOpacity=".98" />
            <path d="M42 0h44c62 165 66 435-10 600H36c74-175 66-445 6-600Z" fill="#DCE8FF" fillOpacity=".58" />
          </svg>
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#F8FAFF]/90 via-[#F8FAFF]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B1F4D]/12 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[590px] lg:px-8 lg:py-20 xl:min-h-[675px] xl:py-24">
          <div className="w-full lg:max-w-[46%] xl:max-w-[47%]">
            <motion.h1
              id="home-hero-title"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: MOTION_EASE }}
              className="font-[var(--font-heading)] text-[2.15rem] font-extrabold leading-[1.06] tracking-tight text-[#111D38] sm:text-5xl lg:text-[3.55rem] xl:text-[4.2rem]"
            >
              <span className="block">A healthier everyday</span>
              <span className="block">
                starts <span className="text-[#1A56DB]">here.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: MOTION_EASE }}
              className="mt-5 max-w-[540px] text-sm leading-6 text-[#4B5A72] sm:text-base sm:leading-7 lg:text-lg lg:leading-8"
            >
              Shop trusted healthcare essentials or rent medical equipment, delivered to your doorstep across Nepal.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: MOTION_EASE }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={MOTION_SPRING}>
                <Link
                  to="/medicines"
                  className="group inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#1A56DB] px-7 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(26,86,219,0.55)] transition-colors duration-200 hover:bg-[#1548BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2"
                >
                  <span>Explore products</span>
                  <svg
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={MOTION_SPRING}>
                <Link
                  to="/equipment"
                  className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-7 py-3 text-sm font-bold text-[#111D38] shadow-xs transition-colors duration-200 hover:border-[#1A56DB] hover:text-[#1A56DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2"
                >
                  Explore equipment rentals
                </Link>
              </motion.div>
            </motion.div>

            {/* Mobile / Tablet photo */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.28, ease: MOTION_EASE }}
              className="mt-8 overflow-hidden rounded-2xl border border-white/80 bg-white shadow-md lg:hidden"
            >
              <img
                src={FAMILY_IMAGE}
                alt="A family enjoying time together at home"
                fetchPriority="high"
                className="h-[260px] w-full object-cover object-[center_32%] sm:h-[360px]"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section aria-label="Sanjeevani marketplace benefits" className="border-b border-[#E0E7F2] bg-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 divide-y divide-[#E5EAF3] px-4 py-2 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
          {BENEFITS.map((benefit, index) => (
            <motion.article
              key={benefit.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.4, delay: index * 0.06, ease: MOTION_EASE }}
              className={`flex items-start gap-3 py-4 sm:px-4 lg:px-5 ${index < BENEFITS.length - 1 ? 'lg:border-r lg:border-[#E5EAF3]' : ''}`}
            >
              <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ECF0FF] text-[#1A56DB]">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">{benefit.icon}</svg>
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1D2A3D]">{benefit.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">{benefit.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
