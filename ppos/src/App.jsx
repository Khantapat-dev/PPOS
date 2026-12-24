import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/mainLayout";
import ProtectedRoute from "./components/auth/protectedRoute";

import HomePage from "./pages/home";
import StockPage from "./pages/stock";
import LoginPage from "./pages/login";
import ForbiddenPage from "./pages/forbidden";
import OrdersPage from "./pages/orders";
import ReportsPage from "./pages/reports";
import SettingsPage from "./pages/settings";
import RegisterPage from "./pages/register";
import UsersPage from "./pages/users";

import CustomerDisplayPage from "./pages/customerDisplay";

import { PERMISSIONS } from "./config/permission";

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      <Route path="/customer-display" element={<CustomerDisplayPage />} />

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <ProtectedRoute permission={PERMISSIONS.POS_VIEW}>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="stock"
          element={
            <ProtectedRoute permission={PERMISSIONS.STOCK_VIEW}>
              <StockPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="orders"
          element={
            <ProtectedRoute permission={PERMISSIONS.ORDERS_VIEW}>
              <OrdersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="reports"
          element={
            <ProtectedRoute permission={PERMISSIONS.REPORTS_VIEW}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="users"
          element={
            <ProtectedRoute permission={PERMISSIONS.USERS_VIEW}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="settings"
          element={
            <ProtectedRoute permission={PERMISSIONS.SETTINGS_VIEW}>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        <Route path="forbidden" element={<ForbiddenPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default App;
