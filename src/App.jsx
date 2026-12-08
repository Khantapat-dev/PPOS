import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import MainLayout from "./layouts/mainLayout";

import HomePage from "./pages/home";
import OrdersPage from "./pages/orders";
import ReportsPage from "./pages/reports";
import StockPage from "./pages/stock";
import SettingsPage from "./pages/settings";

const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />

        <Route path="orders" element={<OrdersPage />} />

        <Route path="reports" element={<ReportsPage />} />

        <Route path="stock" element={<StockPage />} />

        <Route path="settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default App;