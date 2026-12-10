import { BrowserRouter } from "react-router-dom";
import { AdminAuthProvider } from "@/Context/AuthContext";
import { AdminRoutes } from "@/Router/routes";

export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <AdminAuthProvider>
        <AdminRoutes />
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
