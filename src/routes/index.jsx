/**
 * Router Configuration
 * HashRouter for Electron compatibility with lazy-loaded routes
 */

import { lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import MainLayout from '@presentation/layouts/MainLayout';

// Lazy load all tab components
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
    path: '/dashboard',
    element: (
      <MainLayout>
        <Dashboard />
      </MainLayout>
    ),
  },
  {
    path: '/sales',
    element: (
      <MainLayout>
        <SalesTab />
      </MainLayout>
    ),
  },
  {
    path: '/customers',
    element: (
      <MainLayout>
        <CustomersTab />
      </MainLayout>
    ),
  },
  {
    path: '/suppliers',
    element: (
      <MainLayout>
        <SuppliersTab />
      </MainLayout>
    ),
  },
  {
    path: '/inventory',
    element: (
      <MainLayout>
        <InventoryTab />
      </MainLayout>
    ),
  },
  {
    path: '/expenses',
    element: (
      <MainLayout>
        <ExpensesTab />
      </MainLayout>
    ),
  },
  {
    path: '/payments',
    element: (
      <MainLayout>
        <PaymentsTab />
      </MainLayout>
    ),
  },
  {
    path: '/reports',
    element: (
      <MainLayout>
        <ReportsTab />
      </MainLayout>
    ),
  },
  {
    path: '/settings',
    element: (
      <MainLayout>
        <SettingsTab />
      </MainLayout>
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
