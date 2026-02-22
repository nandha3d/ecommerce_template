import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppDispatch } from './hooks/useAppDispatch'
import { checkAuth } from './store/slices/authSlice'
import { fetchCart } from './store/slices/cartSlice'
import { fetchModulesStatus } from './store/slices/licenseSlice'
import ScrollToTop from './components/ui/ScrollToTop'

// Layout
import Layout from './components/layout/Layout'

// Pages
import {
  HomePage,
  ProductsPage,
  ProductDetailPage,
  CartPage,
  CheckoutPage,
  OrderSuccessPage,
  TrackOrderPage,
  LoginPage,
  RegisterPage,
  ProfilePage,
  OrdersPage,
  NotFoundPage,
  AboutPage,
  ContactPage,
  FAQPage,
  PrivacyPolicyPage,
  TermsPage,
  ShippingPolicyPage,
  RefundPolicyPage,
  ITDashboardPage,
  MyReturnsPage,
  ReturnDetailPage,
  RequestReturnPage,
  DynamicPage,
} from './pages'

// Admin Pages
import { AdminDashboard, AdminOrders, AdminOrderDetail, AdminProducts, AdminUsers } from './pages/admin'

// Protected Routes
import ProtectedRoute from './components/auth/ProtectedRoute'
import AdminProtectedRoute from './components/auth/AdminProtectedRoute'
import ITProtectedRoute from './components/auth/ITProtectedRoute'

function App() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    // Check if user is authenticated on app load
    dispatch(checkAuth())
    // Fetch cart on app load
    dispatch(fetchCart())
    // Fetch module license status (force=false to use cache)
    dispatch(fetchModulesStatus(false))
  }, [dispatch])

  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
        <Route path="/track/:orderId" element={<TrackOrderPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />

        {/* Dynamic CMS pages */}
        <Route path="/page/:slug" element={<DynamicPage />} />

        {/* Cart recovery */}
        <Route path="/recover-cart/:token" element={<CartPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:orderId/return" element={<RequestReturnPage />} />
          <Route path="/returns" element={<MyReturnsPage />} />
          <Route path="/returns/:returnId" element={<ReturnDetailPage />} />
        </Route>

        {/* Admin routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/orders/:id" element={<AdminOrderDetail />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>

        {/* IT routes */}
        <Route element={<ITProtectedRoute />}>
          <Route path="/it" element={<ITDashboardPage />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  )
}

export default App
