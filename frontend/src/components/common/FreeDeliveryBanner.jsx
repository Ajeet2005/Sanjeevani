/*
 * FreeDeliveryBanner.jsx — Free Doorstep Delivery Banner
 * Features the exact full graphic banner from the document (2048x705)
 * with the 3D delivery rider on scooter, "Zero Delivery Fee on Orders Above Rs. 499!",
 * "Fast. Hassle-Free. Right to Your Doorstep." and "Order Now >" button.
 */
import { Link } from 'react-router-dom';

const scooterBannerImg = '/images/home-free-delivery-promo.png';

export default function FreeDeliveryBanner() {
  return (
    <section className="w-full" aria-label="Free Delivery Perk">
      <Link
        to="/medicines"
        className="block w-full"
      >
        <img
          src={scooterBannerImg}
          alt="Zero Delivery Fee on Orders Above Rs. 499! Fast. Hassle-Free. Right to Your Doorstep. Order Now"
          className="block h-auto w-full object-contain"
          loading="lazy"
        />
      </Link>
    </section>
  );
}
