import { Link } from 'react-router-dom';

const HERO_IMAGE = '/images/home-hero-reference.png';

export default function HomeHero() {
  return (
    <div>
      <section
        aria-labelledby="home-hero-title"
        className="relative w-full overflow-hidden bg-[#F8FAFF]"
      >
        <h1 id="home-hero-title" className="sr-only">A healthier everyday starts here.</h1>
        <p className="sr-only">
          Shop trusted healthcare essentials or rent medical equipment, delivered to your doorstep across Nepal.
        </p>
        <img
          src={HERO_IMAGE}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          width="1608"
          height="608"
          className="block h-auto w-full"
        />
        <Link
          to="/medicines"
          aria-label="Explore products"
          className="absolute left-[7.5%] top-[65%] z-10 block h-[8%] w-[11.5%] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2"
        >
          <span className="sr-only">Explore products</span>
        </Link>
        <Link
          to="/equipment"
          aria-label="Explore equipment rentals"
          className="absolute left-[19.8%] top-[65%] z-10 block h-[8%] w-[13.8%] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] focus-visible:ring-offset-2"
        >
          <span className="sr-only">Explore equipment rentals</span>
        </Link>
      </section>
    </div>
  );
}
