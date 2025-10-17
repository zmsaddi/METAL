/**
 * Router Configuration
 * HashRouter for Electron compatibility with lazy-loaded routes
 */

import { lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import MainLayout from '@presentation/layouts/MainLayout';
import ProtectedRoute from './ProtectedRoute';

// Lazy load all tab components
const LoginPage = lazy(() => import('@features/auth/LoginPage'));
const Dashboard = lazy(() => import('@features/dashboard/Dashboard'));
const SalesTab = lazy(() => import('@features/sales/SalesTab'));
const CustomersTab = lazy(() => import('@features/customers/CustomersTab'));
const SuppliersTab = lazy(() => import('@features/suppliers/SuppliersTab'));
const InventoryTab = lazy(() => import('@features/inventory/InventoryTab'));
const ExpensesTab = lazy(() => import('@features/expenses/ExpensesTab'));
const PaymentsTab = lazy(() => import('@features/payments/PaymentsTab'));
const ReportsTab = lazy(() => import('@features/reports/ReportsTab'));
const SettingsTab = lazy(() => import('@features/settings/SettingsTab'));

/**
 * Route Definitions
 * Using HashRouter (#/) for Electron compatibility
 */
export const routes = [
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <Dashboard />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/sales',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <SalesTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/customers',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <CustomersTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/suppliers',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <SuppliersTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/inventory',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <InventoryTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/expenses',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <ExpensesTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/payments',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <PaymentsTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/reports',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <ReportsTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/settings',
    element: (
      <ProtectedRoute>
        <MainLayout>
          <SettingsTab />
        </MainLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
];

/**
 * Create Router Instance
 */
export const router = createHashRouter(routes);

export default router;
