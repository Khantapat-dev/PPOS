import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/mainLayout";

import ProtectedRoute from "./components/auth/protectedRoute";

import HomePage from "./pages/home";
import OrdersPage from "./pages/orders";
import ReportsPage from "./pages/reports";
import StockPage from "./pages/stock";
import SettingsPage from "./pages/settings";
import LoginPage from "./pages/login";
import ForbiddenPage from "./pages/forbidden";
import CustomerDisplayPage from "./pages/customerDisplay";

import { PERMISSIONS } from "./config/permission";

const App = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />

      <Route path="/customer-display" element={<CustomerDisplayPage />} />

      {/* Authenticated Layout */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Home / POS */}
        <Route
          index
          element={
            <ProtectedRoute permission={PERMISSIONS.POS_VIEW}>
              <HomePage />
            </ProtectedRoute>
          }
        />

        {/* Orders */}
        <Route
          path="orders"
          element={
            <ProtectedRoute permission={PERMISSIONS.ORDERS_VIEW}>
              <OrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Reports */}
        <Route
          path="reports"
          element={
            <ProtectedRoute permission={PERMISSIONS.REPORTS_VIEW}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />

        {/* Stock */}
        <Route
          path="stock"
          element={
            <ProtectedRoute permission={PERMISSIONS.STOCK_VIEW}>
              <StockPage />
            </ProtectedRoute>
          }
        />

        {/* Settings */}
        <Route
          path="settings"
          element={
            <ProtectedRoute permission={PERMISSIONS.SETTINGS_VIEW}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Forbidden */}
        <Route path="forbidden" element={<ForbiddenPage />} />

        {/* Unknown Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default App;
