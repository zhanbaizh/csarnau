import { lazy, Suspense } from "react";
import { Navigate, Route, BrowserRouter, Routes } from "react-router-dom";
import { CustomerAuthProvider } from "./auth/CustomerAuthContext";
import { StaffAuthProvider } from "./auth/StaffAuthContext";
import { RequireCustomer, RequireOwner, RequireStaff } from "./auth/guards";
import { CustomerLoginPage } from "./pages/customer/Login";
import { CustomerSignupPage } from "./pages/customer/Signup";
import { CustomerCardPage } from "./pages/customer/Card";
import { StaffLoginPage } from "./pages/staff/Login";

// Staff/admin pages pull in the camera QR scanner library, which customers
// never need — code-split so the customer-facing bundle (loaded far more
// often, and the one meant to install as a lightweight PWA) stays small.
const StaffRegisterPage = lazy(() =>
  import("./pages/staff/Register").then((m) => ({ default: m.StaffRegisterPage })),
);
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/Dashboard").then((m) => ({ default: m.AdminDashboardPage })),
);

export default function App() {
  return (
    <CustomerAuthProvider>
      <StaffAuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="app-shell">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Navigate to="/card" replace />} />

              <Route path="/login" element={<CustomerLoginPage />} />
              <Route path="/signup" element={<CustomerSignupPage />} />
              <Route element={<RequireCustomer />}>
                <Route path="/card" element={<CustomerCardPage />} />
              </Route>

              <Route path="/staff/login" element={<StaffLoginPage />} />
              <Route element={<RequireStaff />}>
                <Route path="/staff/register" element={<StaffRegisterPage />} />
              </Route>

              <Route element={<RequireOwner />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/card" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </StaffAuthProvider>
    </CustomerAuthProvider>
  );
}
