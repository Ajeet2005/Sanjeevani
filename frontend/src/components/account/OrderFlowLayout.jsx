import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authStore.js';

export default function OrderFlowLayout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-gray-50)] py-6 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Outlet />
      </div>
    </div>
  );
}
