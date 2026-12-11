import { Link } from 'react-router-dom';
import CategoryHeroBanner from '../../components/common/CategoryHeroBanner.jsx';

function EquipmentPage() {
  return (
    <div className="min-h-screen bg-[var(--color-gray-50)] pb-16 pt-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-1.5 text-xs text-gray-500">
            <li><Link to="/" className="transition-colors hover:text-[var(--color-primary)]">Home</Link></li>
            <li className="text-gray-300">›</li>
            <li className="text-gray-400">Categories</li>
            <li className="text-gray-300">›</li>
            <li className="font-semibold text-gray-900" aria-current="page">Equipment Rental</li>
          </ol>
        </nav>
        <CategoryHeroBanner
          category="rental"
          eyebrow="Flexible equipment access"
          title="Medical Equipment Rental"
          description="Reserve essential medical equipment for selected dates, with a fully refundable security deposit."
          targetId="equipment-rental-status"
          ctaLabel="Rental details"
        />
        <section id="equipment-rental-status" className="rounded-2xl border border-blue-100 bg-white px-6 py-10 text-center shadow-xs">
          <h2 className="text-lg font-bold text-gray-900">Equipment rentals are coming soon</h2>
          <p className="mt-2 text-sm text-gray-500">We’re preparing the rental catalog and booking flow.</p>
        </section>
      </div>
    </div>
  );
}
export default EquipmentPage;
