import type { RouteObject } from "react-router-dom";
import Layout from "@/Components/Layout";
import NotFound from "@/Pages/NotFound";
import Home from "@/Pages/home/page";
import About from "@/Pages/about/page";
import ServicesPage from "@/Pages/services/page";
import ServiceDetail from "@/Pages/services/ServicesDetail";
import TrackPage from "@/Pages/track/page";
import ContactPage from "@/Pages/contact/page";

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
];

export default routes;
