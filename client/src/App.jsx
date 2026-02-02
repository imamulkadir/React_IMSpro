import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './layouts/Layout';
import ForgotPassword from './pages/ForgotPassword';
import ProductList from './pages/ProductList';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SupplierList from './pages/SupplierList';
import CustomerList from './pages/CustomerList';
import TransactionList from './pages/TransactionList';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import UserList from './pages/UserList';
import ActivityLogs from './pages/ActivityLogs';
import AdminRoute from './components/AdminRoute';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-center" reverseOrder={false} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Layout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="products" element={<ProductList />} />
                <Route path="suppliers" element={<SupplierList />} />
                <Route path="customers" element={<CustomerList />} />
                <Route path="transactions" element={<TransactionList />} />
                <Route path="reports" element={<Reports />} />
                
                <Route path="settings" element={<Settings />} />

                {/* Admin Only Routes */}
                <Route element={<AdminRoute />}>
                  <Route path="users" element={<UserList />} />
                  <Route path="logs" element={<ActivityLogs />} />
                </Route>
              </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
