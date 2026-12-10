import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "@/Layouts/AdminLayout";
import AdminLogin from "@/Pages/Login";
import Dashboard from "@/Pages/Dashboard";
import Enquiries from "@/Pages/Enquiries";
import EnquiryDetail from "@/Pages/EnquiryDetail";
import Orders from "@/Pages/Orders";
import OrderDetail from "@/Pages/OrderDetail";
import AdminUsers from "@/Pages/Users";
import { useAdminAuth } from "@/Hooks/useAdminAuth";

function LoginRoute() {
  const { user } = useAdminAuth();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return <AdminLogin />;
}

/**
 * All routes are defined relative to <BrowserRouter basename="/admin">.
 * Never prefix these routes with "/admin" again.
 */
export function AdminRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route element={<AdminLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/enquiries" element={<Enquiries />} />
        <Route path="/enquiries/:id" element={<EnquiryDetail />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
