/*
 * App.jsx — Root component
 * Sets up route definitions and wraps everything in the CartProvider context.
 */
import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { CartProvider } from './context/CartContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { CurrencyProvider } from './context/CurrencyContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { MessagingProvider } from './context/MessagingContext.jsx';
import { CommerceProvider } from './context/CommerceContext.jsx';
import { AdvertisingProvider } from './context/AdvertisingContext.jsx';
import { AccountProvider } from './context/AccountContext.jsx';
import { PrescriptionProvider } from './context/PrescriptionContext.jsx';
import { ProductEngagementProvider } from './context/ProductEngagementContext.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import LoadingSpinner from './components/ui/LoadingSpinner.jsx';
import LoginModal from './components/auth/LoginModal.jsx';
import NetworkStatusBanner from './components/common/NetworkStatusBanner.jsx';
import ScrollRestoration from './components/common/ScrollRestoration.jsx';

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
const WorkspaceLayout = lazy(() => import('./components/workspace/WorkspaceLayout.jsx'));
const WorkspacePage = lazy(() => import('./pages/workspace/WorkspacePage.jsx'));
const CartPage = lazy(() => import('./pages/customer/CartPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage.jsx'));
const AccountLayout = lazy(() => import('./components/account/AccountLayout.jsx'));
const ProfilePage = lazy(() => import('./pages/account/ProfilePage.jsx'));
const AddressesPage = lazy(() => import('./pages/account/AddressesPage.jsx'));
const OrdersPage = lazy(() => import('./pages/account/OrdersPage.jsx'));
const OrderHistoryPage = lazy(() => import('./pages/account/OrderHistoryPage.jsx'));
const CustomerPrescriptionsPage = lazy(() => import('./pages/account/PrescriptionsPage.jsx'));
const OrderDetailsPage = lazy(() => import('./pages/account/OrderDetailsPage.jsx'));
const OrderTimelinePage = lazy(() => import('./pages/account/OrderTimelinePage.jsx'));
const OrderFlowLayout = lazy(() => import('./components/account/OrderFlowLayout.jsx'));
const RentalsPage = lazy(() => import('./pages/account/RentalsPage.jsx'));
const RentalDetailsPage = lazy(() => import('./pages/account/RentalDetailsPage.jsx'));
const RentalHistoryPage = lazy(() => import('./pages/account/RentalHistoryPage.jsx'));
const RentalRequestsPage = lazy(() => import('./pages/account/RentalRequestsPage.jsx'));
const RentalConfirmationPage = lazy(() => import('./pages/account/RentalConfirmationPage.jsx'));
const WishlistPage = lazy(() => import('./pages/account/WishlistPage.jsx'));
const SubscriptionPage = lazy(() => import('./pages/account/SubscriptionPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/account/NotificationsPage.jsx'));
const CustomerMessagesPage = lazy(() => import('./pages/account/CustomerMessagesPage.jsx'));
const CustomerSupportPage = lazy(() => import('./pages/account/CustomerSupportPage.jsx'));
const ReturnRequestsPage = lazy(() => import('./pages/account/ReturnRequestsPage.jsx'));
const SecurityPage = lazy(() => import('./pages/account/SecurityPage.jsx'));
const RewardsPage = lazy(() => import('./pages/account/RewardsPage.jsx'));
const MedicinesPage = lazy(() => import('./pages/public/MedicinesPage.jsx'));
const SearchResultsPage = lazy(() => import('./pages/public/SearchResultsPage.jsx'));
const NutritionSupplementsPage = lazy(() => import('./pages/public/NutritionSupplementsPage.jsx'));
const EquipmentPage = lazy(() => import('./pages/public/EquipmentPage.jsx'));
const EquipmentDetailsPage = lazy(() => import('./pages/public/EquipmentDetailsPage.jsx'));
const RentalCheckoutPage = lazy(() => import('./pages/public/RentalCheckoutPage.jsx'));
const VendorsPage = lazy(() => import('./pages/public/VendorsPage.jsx'));
const UploadPrescriptionPage = lazy(() => import('./pages/public/UploadPrescriptionPage.jsx'));
const PrescriptionVerificationPage = lazy(() => import('./pages/workspace/PrescriptionVerificationPage.jsx'));
const BlogPage = lazy(() => import('./pages/public/BlogPage.jsx'));
const BlogPostPage = lazy(() => import('./pages/public/BlogPostPage.jsx'));
const SanjeevaniPlusPage = lazy(() => import('./pages/public/SanjeevaniPlusPage.jsx'));
const OffersPage = lazy(() => import('./pages/public/OffersPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/public/ProductDetailPage.jsx'));
const ContactPage = lazy(() => import('./pages/public/ContactPage.jsx'));
const VendorMessagesPage = lazy(() => import('./pages/workspace/VendorMessagesPage.jsx'));
const AdminSupportInboxPage = lazy(() => import('./pages/workspace/AdminSupportInboxPage.jsx'));
const ReturnsManagementPage = lazy(() => import('./pages/workspace/ReturnsManagementPage.jsx'));
const VendorEarningsPage = lazy(() => import('./pages/workspace/VendorEarningsPage.jsx'));
const AdminPayoutsPage = lazy(() => import('./pages/workspace/AdminPayoutsPage.jsx'));
const VendorProductQuestionsPage = lazy(() => import('./pages/workspace/VendorProductQuestionsPage.jsx'));
const VendorDeliveryRequestsPage = lazy(() => import('./pages/workspace/VendorDeliveryRequestsPage.jsx'));
const SupportCenterPage = lazy(() => import('./pages/public/SupportCenterPage.jsx'));
const ShippingDeliveryFAQ = lazy(() => import('./pages/public/ShippingDeliveryFAQ.jsx'));
const ReturnsRefundsFAQ = lazy(() => import('./pages/public/ReturnsRefundsFAQ.jsx'));
const TrackOrderFAQ = lazy(() => import('./pages/public/TrackOrderFAQ.jsx'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage.jsx'));
const SharedWishlistPage = lazy(() => import('./pages/public/SharedWishlistPage.jsx'));

function LegacyOrderDetailsRedirect() {
  const { orderId } = useParams();
  return <Navigate to={`/orders/${encodeURIComponent(orderId)}`} replace />;
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
    <ThemeProvider>
      <CurrencyProvider>
        <AdvertisingProvider>
        <AuthProvider>
          <MessagingProvider>
          <AccountProvider>
          <CommerceProvider>
          <ProductEngagementProvider>
          <PrescriptionProvider>
            <CartProvider>
              <LoginModal />
              <NetworkStatusBanner />
              <ScrollRestoration />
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

              {/* Role-protected vendor and administration workspaces (demo-backed frontend) */}
              <Route path="/vendor" element={<WorkspaceLayout workspace="vendor" />}>
                <Route path="dashboard" element={<WorkspacePage workspace="vendor" page="dashboard" />} />
                <Route path="products" element={<WorkspacePage workspace="vendor" page="products" />} />
                <Route path="orders" element={<WorkspacePage workspace="vendor" page="orders" />} />
                <Route path="delivery-requests" element={<VendorDeliveryRequestsPage />} />
                <Route path="prescriptions" element={<PrescriptionVerificationPage />} />
                <Route path="rentals" element={<WorkspacePage workspace="vendor" page="rentals" />} />
                <Route path="inventory" element={<WorkspacePage workspace="vendor" page="inventory" />} />
                <Route path="promotions" element={<WorkspacePage workspace="vendor" page="promotions" />} />
                <Route path="reviews" element={<WorkspacePage workspace="vendor" page="reviews" />} />
                <Route path="messages/:conversationId?" element={<VendorMessagesPage />} />
                <Route path="product-questions" element={<VendorProductQuestionsPage />} />
                <Route path="returns" element={<ReturnsManagementPage workspaceRole="vendor" />} />
                <Route path="earnings" element={<VendorEarningsPage />} />
                <Route path="analytics" element={<WorkspacePage workspace="vendor" page="analytics" />} />
                <Route path="profile" element={<WorkspacePage workspace="vendor" page="profile" />} />
                <Route path="profile/store" element={<WorkspacePage workspace="vendor" page="profile/store" />} />
                <Route path="profile/verification" element={<WorkspacePage workspace="vendor" page="profile/verification" />} />
                <Route path="settings/notifications" element={<WorkspacePage workspace="vendor" page="settings/notifications" />} />
                <Route path="settings/appearance" element={<WorkspacePage workspace="vendor" page="settings/appearance" />} />
                <Route path="settings/security" element={<WorkspacePage workspace="vendor" page="settings/security" />} />
                <Route path="settings/sessions" element={<WorkspacePage workspace="vendor" page="settings/sessions" />} />
              </Route>
              <Route path="/admin" element={<WorkspaceLayout workspace="admin" />}>
                <Route path="dashboard" element={<WorkspacePage workspace="admin" page="dashboard" />} />
                <Route path="customers" element={<WorkspacePage workspace="admin" page="customers" />} />
                <Route path="vendors" element={<WorkspacePage workspace="admin" page="vendors" />} />
                <Route path="vendor-verification" element={<WorkspacePage workspace="admin" page="vendor-verification" />} />
                <Route path="products" element={<WorkspacePage workspace="admin" page="products" />} />
                <Route path="orders" element={<WorkspacePage workspace="admin" page="orders" />} />
                <Route path="rentals" element={<WorkspacePage workspace="admin" page="rentals" />} />
                <Route path="payments" element={<WorkspacePage workspace="admin" page="payments" />} />
                <Route path="advertisements" element={<WorkspacePage workspace="admin" page="advertisements" />} />
                <Route path="reports" element={<WorkspacePage workspace="admin" page="reports" />} />
                <Route path="support/:conversationId?" element={<AdminSupportInboxPage />} />
                <Route path="returns" element={<ReturnsManagementPage workspaceRole="admin" />} />
                <Route path="payouts" element={<AdminPayoutsPage />} />
                <Route path="analytics" element={<WorkspacePage workspace="admin" page="analytics" />} />
                <Route path="profile" element={<WorkspacePage workspace="admin" page="profile" />} />
                <Route path="profile/access" element={<WorkspacePage workspace="admin" page="profile/access" />} />
                <Route path="settings/notifications" element={<WorkspacePage workspace="admin" page="settings/notifications" />} />
                <Route path="settings/appearance" element={<WorkspacePage workspace="admin" page="settings/appearance" />} />
                <Route path="settings/security" element={<WorkspacePage workspace="admin" page="settings/security" />} />
                <Route path="settings/sessions" element={<WorkspacePage workspace="admin" page="settings/sessions" />} />
              </Route>

              {/* All marketplace pages use the main layout (header + footer) */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/wishlist/shared" element={<SharedWishlistPage />} />
                <Route path="/medicines" element={<MedicinesPage />} />
                <Route path="/nutrition" element={<NutritionSupplementsPage />} />
                <Route path="/health-devices" element={<MedicinesPage />} />
                <Route path="/healthcare" element={<MedicinesPage />} />
                <Route path="/offers" element={<OffersPage />} />
                <Route path="/equipment" element={<EquipmentPage />} />
                <Route path="/equipment/checkout" element={<RentalCheckoutPage />} />
                <Route path="/equipment/:equipmentId" element={<EquipmentDetailsPage />} />
                <Route path="/vendors" element={<VendorsPage />} />
                <Route path="/upload-prescription" element={<UploadPrescriptionPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/plus" element={<SanjeevaniPlusPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/support" element={<SupportCenterPage />} />
                <Route path="/shipping-delivery" element={<ShippingDeliveryFAQ />} />
                <Route path="/returns-refunds" element={<ReturnsRefundsFAQ />} />
                <Route path="/track-order" element={<TrackOrderFAQ />} />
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
                  <Route path="orders/history" element={<OrderHistoryPage />} />
                  <Route path="returns" element={<ReturnRequestsPage />} />
                  <Route path="messages/:conversationId?" element={<CustomerMessagesPage />} />
                  <Route path="support/:conversationId?" element={<CustomerSupportPage />} />
                  <Route path="prescriptions" element={<CustomerPrescriptionsPage />} />
                  <Route path="rewards" element={<RewardsPage />} />
                  <Route path="orders/:orderId" element={<LegacyOrderDetailsRedirect />} />
                  <Route path="rentals" element={<RentalsPage />} />
                  <Route path="rentals/history" element={<RentalHistoryPage />} />
                  <Route path="rentals/requests" element={<RentalRequestsPage />} />
                  <Route path="rentals/confirmation/:rentalId" element={<RentalConfirmationPage />} />
                  <Route path="rentals/:rentalId" element={<RentalDetailsPage />} />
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
          </PrescriptionProvider>
          </ProductEngagementProvider>
          </CommerceProvider>
          </AccountProvider>
          </MessagingProvider>
        </AuthProvider>
        </AdvertisingProvider>
      </CurrencyProvider>
    </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
