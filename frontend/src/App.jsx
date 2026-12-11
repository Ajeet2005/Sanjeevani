/*
 * App.jsx — Root component
 * Sets up route definitions and wraps everything in the CartProvider context.
 */
import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { CurrencyProvider } from './context/CurrencyContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { AccountProvider } from './context/AccountContext.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import LoadingSpinner from './components/ui/LoadingSpinner.jsx';
import LoginModal from './components/auth/LoginModal.jsx';

// ─── Eager-loaded (home page — always needed) ───
import HomePage from './pages/public/HomePage.jsx';

// ─── Lazy-loaded pages (code-split for performance) ───
const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage.jsx'));
const VendorLoginPage = lazy(() => import('./pages/auth/VendorLoginPage.jsx'));
const VendorRegisterPage = lazy(() => import('./pages/auth/VendorRegisterPage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/auth/AdminLoginPage.jsx'));
const AdminRegisterPage = lazy(() => import('./pages/auth/AdminRegisterPage.jsx'));
const CartPage = lazy(() => import('./pages/customer/CartPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage.jsx'));
const AccountLayout = lazy(() => import('./components/account/AccountLayout.jsx'));
const ProfilePage = lazy(() => import('./pages/account/ProfilePage.jsx'));
const AddressesPage = lazy(() => import('./pages/account/AddressesPage.jsx'));
const OrdersPage = lazy(() => import('./pages/account/OrdersPage.jsx'));
const OrderDetailsPage = lazy(() => import('./pages/account/OrderDetailsPage.jsx'));
const OrderTimelinePage = lazy(() => import('./pages/account/OrderTimelinePage.jsx'));
const OrderFlowLayout = lazy(() => import('./components/account/OrderFlowLayout.jsx'));
const RentalsPage = lazy(() => import('./pages/account/RentalsPage.jsx'));
const WishlistPage = lazy(() => import('./pages/account/WishlistPage.jsx'));
const SubscriptionPage = lazy(() => import('./pages/account/SubscriptionPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/account/NotificationsPage.jsx'));
const SecurityPage = lazy(() => import('./pages/account/SecurityPage.jsx'));
const MedicinesPage = lazy(() => import('./pages/public/MedicinesPage.jsx'));
const NutritionSupplementsPage = lazy(() => import('./pages/public/NutritionSupplementsPage.jsx'));
const EquipmentPage = lazy(() => import('./pages/public/EquipmentPage.jsx'));
const VendorsPage = lazy(() => import('./pages/public/VendorsPage.jsx'));
const UploadPrescriptionPage = lazy(() => import('./pages/public/UploadPrescriptionPage.jsx'));
const BlogPage = lazy(() => import('./pages/public/BlogPage.jsx'));
const BlogPostPage = lazy(() => import('./pages/public/BlogPostPage.jsx'));
const SanjeevaniPlusPage = lazy(() => import('./pages/public/SanjeevaniPlusPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/public/ProductDetailPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage.jsx'));

function LegacyOrderDetailsRedirect() {
  const { orderId } = useParams();
  return <Navigate to={`/orders/${encodeURIComponent(orderId)}`} replace />;
}

function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <AccountProvider>
            <CartProvider>
              <LoginModal />
              <Suspense fallback={<LoadingSpinner />}>
              <Routes>
              {/* Standalone Customer, Vendor, and Admin Authentication Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/vendor" element={<VendorLoginPage />} />
              <Route path="/vendor/login" element={<VendorLoginPage />} />
              <Route path="/vendor/register" element={<VendorRegisterPage />} />
              <Route path="/admin" element={<AdminLoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/register" element={<AdminRegisterPage />} />

              {/* All marketplace pages use the main layout (header + footer) */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/medicines" element={<MedicinesPage />} />
                <Route path="/nutrition" element={<NutritionSupplementsPage />} />
                <Route path="/health-devices" element={<MedicinesPage />} />
                <Route path="/healthcare" element={<MedicinesPage />} />
                <Route path="/offers" element={<MedicinesPage />} />
                <Route path="/equipment" element={<EquipmentPage />} />
                <Route path="/vendors" element={<VendorsPage />} />
                <Route path="/upload-prescription" element={<UploadPrescriptionPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/plus" element={<SanjeevaniPlusPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route element={<OrderFlowLayout />}>
                  <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
                  <Route path="/orders/:orderId/timeline" element={<OrderTimelinePage />} />
                </Route>
                <Route path="/account" element={<AccountLayout />}>
                  <Route index element={<ProfilePage />} />
                  <Route path="addresses" element={<AddressesPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="orders/:orderId" element={<LegacyOrderDetailsRedirect />} />
                  <Route path="rentals" element={<RentalsPage />} />
                  <Route path="wishlist" element={<WishlistPage />} />
                  <Route path="subscription" element={<SubscriptionPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="security" element={<SecurityPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            </Suspense>
          </CartProvider>
          </AccountProvider>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
}

export default App;
