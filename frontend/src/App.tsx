import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Auth Guards (static import for route guards)
import { ProtectedRoute, GuestRoute } from './features/storefront/components/AuthGuard';
import ModuleGuard from './features/admin/components/ModuleGuard';

// Layouts
const AdminLayout = React.lazy(() => import('./features/admin/AdminLayout'));
const StorefrontLayout = React.lazy(() => import('./features/storefront/StorefrontLayout'));

// Admin Pages
const Dashboard = React.lazy(() => import('./features/admin/pages/Dashboard'));
const ProductList = React.lazy(() => import('./features/admin/pages/ProductList'));
const ProductCreate = React.lazy(() => import('./features/admin/pages/ProductCreate'));
const AttributeList = React.lazy(() => import('./features/admin/pages/AttributeList'));
const OrderList = React.lazy(() => import('./features/admin/pages/OrderList'));
const OrderDetail = React.lazy(() => import('./features/admin/pages/OrderDetail'));
const ReturnManagement = React.lazy(() => import('./features/admin/pages/ReturnManagement'));
const AbandonedCartDashboard = React.lazy(() => import('./features/admin/pages/AbandonedCartDashboard'));
const CMSPages = React.lazy(() => import('./features/admin/pages/CMSPages'));
const ReviewModeration = React.lazy(() => import('./features/admin/pages/ReviewModeration'));
const CustomerList = React.lazy(() => import('./features/admin/pages/CustomerList'));
const CustomerProfile = React.lazy(() => import('./features/admin/pages/CustomerProfile'));
const UsersList = React.lazy(() => import('./features/admin/pages/UsersList'));
const UserDetail = React.lazy(() => import('./features/admin/pages/UserDetail'));
const UserCreate = React.lazy(() => import('./features/admin/pages/UserCreate'));
const CouponManagement = React.lazy(() => import('./features/admin/pages/CouponManagement'));
const Settings = React.lazy(() => import('./features/admin/pages/Settings'));
const InventoryManagement = React.lazy(() => import('./features/admin/pages/InventoryManagement'));
const AnalyticsPage = React.lazy(() => import('./features/admin/pages/AnalyticsPage'));
const PricingPage = React.lazy(() => import('./features/admin/pages/PricingPage'));
const GlobalizationPage = React.lazy(() => import('./features/admin/pages/GlobalizationPage'));
const ModulesPage = React.lazy(() => import('./features/admin/pages/ModulesPage'));
const SecurityPage = React.lazy(() => import('./features/admin/pages/SecurityPage'));
const Login = React.lazy(() => import('./features/admin/pages/Login'));
const CategoryManagement = React.lazy(() => import('./features/admin/pages/CategoryManagement'));
const BrandManagement = React.lazy(() => import('./features/admin/pages/BrandManagement'));
const BundleManagement = React.lazy(() => import('./features/admin/pages/BundleManagement'));

// Storefront Pages
const Home = React.lazy(() => import('./features/storefront/pages/Home'));
const ProductCatalog = React.lazy(() => import('./features/storefront/pages/ProductCatalog'));
const ProductDetail = React.lazy(() => import('./features/storefront/pages/ProductDetail'));
const CartPage = React.lazy(() => import('./features/storefront/pages/CartPage'));
const CheckoutPage = React.lazy(() => import('./features/storefront/pages/CheckoutPage'));
const OrderSuccessPage = React.lazy(() => import('./features/storefront/pages/OrderSuccessPage'));
const OrdersPage = React.lazy(() => import('./features/storefront/pages/OrdersPage'));
const TrackOrderPage = React.lazy(() => import('./features/storefront/pages/TrackOrderPage'));
const LoginPage = React.lazy(() => import('./features/storefront/pages/LoginPage'));
const ReturnRequestPage = React.lazy(() => import('./features/storefront/pages/ReturnRequestPage'));
const CartRecovery = React.lazy(() => import('./features/storefront/pages/CartRecovery'));
const DynamicPage = React.lazy(() => import('./features/storefront/pages/DynamicPage'));
const RegisterPage = React.lazy(() => import('./features/storefront/pages/RegisterPage'));
const ForgotPasswordPage = React.lazy(() => import('./features/storefront/pages/ForgotPasswordPage'));
const AccountPage = React.lazy(() => import('./features/storefront/pages/AccountPage'));
const AddressesPage = React.lazy(() => import('./features/storefront/pages/AddressesPage'));
const WishlistPage = React.lazy(() => import('./features/storefront/pages/WishlistPage'));
const SettingsPage = React.lazy(() => import('./features/storefront/pages/SettingsPage'));
const OrderDetailPage = React.lazy(() => import('./features/storefront/pages/OrderDetailPage'));
const AboutPage = React.lazy(() => import('./features/storefront/pages/AboutPage'));
const ContactPage = React.lazy(() => import('./features/storefront/pages/ContactPage'));
const FAQPage = React.lazy(() => import('./features/storefront/pages/FAQPage'));
const NotFoundPage = React.lazy(() => import('./features/storefront/pages/NotFoundPage'));

// Components
const ScrollToTop = React.lazy(() => import('./features/storefront/components/ScrollToTop'));
const CheckoutIdleWarning = React.lazy(() => import('./components/checkout/CheckoutIdleWarning'));

// Helper to dynamically load named exports from PolicyPages
const PolicyPagesWrapper: React.FC<{ page: string }> = ({ page }) => {
  const [Component, setComponent] = React.useState<React.FC | null>(null);
  React.useEffect(() => {
    import('./features/storefront/pages/PolicyPages').then((m) => {
      switch (page) {
        case 'privacy': setComponent(() => m.PrivacyPolicyPage); break;
        case 'terms': setComponent(() => m.TermsPage); break;
        case 'refund': setComponent(() => m.RefundPolicyPage); break;
        case 'shipping': setComponent(() => m.ShippingPolicyPage); break;
      }
    });
  }, [page]);
  return Component ? <Component /> : null;
};

import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchProfile } from './store/authSlice';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { token, user, loading } = useAppSelector((state) => state.auth);

  React.useEffect(() => {
    if (token && !user) {
      dispatch(fetchProfile());
    }
  }, [token, user, dispatch]);

  if (token && !user && loading) {
    return (
      <div className="flex-center" style={{
        height: '100vh',
        backgroundColor: 'var(--bg-main)',
        flexDirection: 'column',
        gap: 'var(--space-md)'
      }}>
        <div className="spinner" />
        <span style={{ color: 'var(--text-secondary)' }}>Restoring session...</span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="flex-center" style={{ height: '100vh', backgroundColor: 'var(--bg-main)' }}>Loading...</div>}>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/login" element={<Login />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="products" element={<ModuleGuard module="products"><ProductList /></ModuleGuard>} />
            <Route path="products/create" element={<ModuleGuard module="products"><ProductCreate /></ModuleGuard>} />
            <Route path="products/:id/edit" element={<ModuleGuard module="products"><ProductCreate /></ModuleGuard>} />

            <Route path="categories" element={<ModuleGuard module="categories"><CategoryManagement /></ModuleGuard>} />
            <Route path="brands" element={<ModuleGuard module="brands"><BrandManagement /></ModuleGuard>} />
            <Route path="bundles" element={<ModuleGuard module="bundles"><BundleManagement /></ModuleGuard>} />
            <Route path="attributes" element={<ModuleGuard module="attributes"><AttributeList /></ModuleGuard>} />

            <Route path="orders" element={<ModuleGuard module="orders"><OrderList /></ModuleGuard>} />
            <Route path="orders/:id" element={<ModuleGuard module="orders"><OrderDetail /></ModuleGuard>} />

            <Route path="returns" element={<ModuleGuard module="returns"><ReturnManagement /></ModuleGuard>} />
            <Route path="abandoned-carts" element={<ModuleGuard module="abandoned-carts"><AbandonedCartDashboard /></ModuleGuard>} />
            <Route path="pages" element={<ModuleGuard module="pages"><CMSPages /></ModuleGuard>} />
            <Route path="reviews" element={<ModuleGuard module="reviews"><ReviewModeration /></ModuleGuard>} />

            <Route path="customers" element={<ModuleGuard module="customers"><CustomerList /></ModuleGuard>} />
            <Route path="customers/:id" element={<ModuleGuard module="customers"><CustomerProfile /></ModuleGuard>} />

            <Route path="users" element={<ModuleGuard module="users"><UsersList /></ModuleGuard>} />
            <Route path="users/create" element={<ModuleGuard module="users"><UserCreate /></ModuleGuard>} />
            <Route path="users/:id" element={<ModuleGuard module="users"><UserDetail /></ModuleGuard>} />

            <Route path="marketing" element={<ModuleGuard module="marketing"><CouponManagement /></ModuleGuard>} />
            <Route path="analytics" element={<ModuleGuard module="analytics"><AnalyticsPage /></ModuleGuard>} />
            <Route path="pricing" element={<ModuleGuard module="pricing"><PricingPage /></ModuleGuard>} />
            <Route path="globalization" element={<ModuleGuard module="globalization"><GlobalizationPage /></ModuleGuard>} />
            <Route path="modules" element={<ModuleGuard module="modules"><ModulesPage /></ModuleGuard>} />
            <Route path="security" element={<ModuleGuard module="security"><SecurityPage /></ModuleGuard>} />
            <Route path="settings" element={<ModuleGuard module="settings"><Settings /></ModuleGuard>} />
            <Route path="inventory" element={<ModuleGuard module="inventory"><InventoryManagement /></ModuleGuard>} />
          </Route>

          {/* Storefront Routes */}
          <Route path="/" element={<StorefrontLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<ProductCatalog />} />
            <Route path="products/:slug" element={<ProductDetail />} />

            {/* Cart & Checkout */}
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="order-success" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />

            {/* Auth (Guest only) */}
            <Route path="login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
            <Route path="forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />

            {/* Account (Protected — nested) */}
            <Route path="account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>}>
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
              <Route path="addresses" element={<AddressesPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Returns & External Protected */}
            <Route path="orders/:orderNumber/return" element={<ProtectedRoute><ReturnRequestPage /></ProtectedRoute>} />

            {/* Order Tracking (public) */}
            <Route path="track" element={<TrackOrderPage />} />

            {/* Info Pages */}
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="faq" element={<FAQPage />} />

            {/* Policy Pages */}
            <Route path="privacy" element={<PolicyPagesWrapper page="privacy" />} />
            <Route path="terms" element={<PolicyPagesWrapper page="terms" />} />
            <Route path="refund-policy" element={<PolicyPagesWrapper page="refund" />} />
            <Route path="shipping-policy" element={<PolicyPagesWrapper page="shipping" />} />

            {/* Recovery & CMS */}
            <Route path="cart/recover" element={<CartRecovery />} />
            <Route path="page/:slug" element={<DynamicPage />} />
            <Route path=":slug" element={<DynamicPage />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster position="top-right" />
      <Suspense fallback={null}>
        {window.location.pathname.startsWith('/checkout') && <CheckoutIdleWarning />}
      </Suspense>
    </BrowserRouter>
  );
};

export default App;

