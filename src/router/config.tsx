import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import Layout from "@frontend/components/Layout";
import NotFound from "@frontend/pages/NotFound";
import Home from "@frontend/pages/home/page";
import About from "@frontend/pages/about/page";
import ServicesPage from "@frontend/pages/services/page";
import ServiceDetail from "@frontend/pages/services/ServicesDetail";
import TrackPage from "@frontend/pages/track/page";
import ContactPage from "@frontend/pages/contact/page";
import AdminLayout from "@admin/layout/AdminLayout";
import AdminDashboard from "@admin/pages/Dashboard";
import AdminEnquiries from "@admin/pages/Enquiries";
import AdminEnquiryDetail from "@admin/pages/EnquiryDetail";
import AdminOrders from "@admin/pages/Orders";
import AdminOrderDetail from "@admin/pages/OrderDetail";
import AdminUsers from "@admin/pages/Users";

const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about-us", element: <About /> },
      { path: "/services", element: <ServicesPage /> },
      { path: "/services/:slug", element: <ServiceDetail /> },
      { path: "/track-order", element: <TrackPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "enquiries", element: <AdminEnquiries /> },
      { path: "enquiries/:id", element: <AdminEnquiryDetail /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "orders/:id", element: <AdminOrderDetail /> },
      { path: "users", element: <AdminUsers /> },
    ],
  },
];

export default routes;