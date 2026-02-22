import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AdminLayout } from './features/admin/components/Layout/AdminLayout';
import { DashboardPage } from './features/admin/pages/Dashboard/DashboardPage';
import { ProductListPage } from './features/admin/pages/Products/ProductListPage';
import { LoginPage } from './features/admin/pages/Auth/LoginPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={<AdminLayout><DashboardPage /></AdminLayout>} />
        <Route path="/products" element={<AdminLayout><ProductListPage /></AdminLayout>} />

        {/* Fallback */}
        <Route path="*" element={<AdminLayout><DashboardPage /></AdminLayout>} />
      </Routes>
    </Router>
  );
}

export default App;
