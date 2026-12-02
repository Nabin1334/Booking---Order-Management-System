import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { DashboardPage } from "../pages/customer/DashboardPage";
import { ServicesPage } from "../pages/customer/ServicesPage";
import { ServiceDetailPage } from "../pages/customer/ServiceDetailPage";
import { BookingCreatePage } from "../pages/customer/BookingCreatePage";
import { MyBookingsPage } from "../pages/customer/MyBookingsPage";
import { AdminServicesPage } from "../pages/admin/AdminServicesPage";
import { AdminBookingsPage } from "../pages/admin/AdminBookingsPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [{
      element: <AppLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: "services", element: <ServicesPage /> },
        { path: "services/:serviceId", element: <ServiceDetailPage /> },
        { path: "services/:serviceId/book", element: <BookingCreatePage /> },
        { path: "bookings", element: <MyBookingsPage /> },
      ],
    }],
  },
  {
    element: <ProtectedRoute admin />,
    children: [{
      element: <AppLayout />,
      children: [
        { path: "admin/services", element: <AdminServicesPage /> },
        { path: "admin/bookings", element: <AdminBookingsPage /> },
      ],
    }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
