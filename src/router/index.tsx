import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';
import { CustomerLayout } from '../components/layout/CustomerLayout';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Spinner } from '../components/ui/Spinner';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/customer/Dashboard';
import Products from '../pages/customer/Products';
import Orders from '../pages/customer/Orders';
import Profile from '../pages/customer/Profile';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminProducts from '../pages/admin/Products';
import AdminOrders from '../pages/admin/Orders';
import AdminCustomers from '../pages/admin/Customers';
import AdminAnalytics from '../pages/admin/Analytics';
import AdminSettings from '../pages/admin/Settings';

// Protected Route Component
const ProtectedRoute = ({ 
  children, 
  allowedRole 
}: { 
  children: ReactNode; 
  allowedRole: UserRole 
}) => {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role !== allowedRole) {
    const redirectPath = role === 'admin' ? '/admin/dashboard' : '/customer/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  const Layout = role === 'admin' ? AdminLayout : CustomerLayout;

  return <Layout>{children}</Layout>;
};

// Placeholder components for pages to be built in next prompts
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h1 className="text-3xl font-display font-bold text-primary">{title}</h1>
    </div>
    <div className="bg-surface p-12 rounded-card border border-slate-200 flex flex-col items-center justify-center text-center space-y-4">
      <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center">
        <Spinner size="md" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-primary">Hazırlanıyor...</h2>
        <p className="text-slate-500">Bu sayfa bir sonraki aşamada tamamlanacaktır.</p>
      </div>
    </div>
  </div>
);

export const routes = [
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  // Customer Routes
  {
    path: '/customer/dashboard',
    element: (
      <ProtectedRoute allowedRole="customer">
        <Dashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/products',
    element: (
      <ProtectedRoute allowedRole="customer">
        <Products />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/cart',
    element: (
      <ProtectedRoute allowedRole="customer">
        <Products />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/orders',
    element: (
      <ProtectedRoute allowedRole="customer">
        <Orders />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/profile',
    element: (
      <ProtectedRoute allowedRole="customer">
        <Profile />
      </ProtectedRoute>
    ),
  },
  // Admin Routes
  {
    path: '/admin/dashboard',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/products',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminProducts />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/customers',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminCustomers />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/orders',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminOrders />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/analytics',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminAnalytics />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/settings',
    element: (
      <ProtectedRoute allowedRole="admin">
        <AdminSettings />
      </ProtectedRoute>
    ),
  },
];
