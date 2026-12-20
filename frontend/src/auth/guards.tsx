import { Navigate, Outlet } from "react-router-dom";
import { useCustomerAuth } from "./CustomerAuthContext";
import { useStaffAuth } from "./StaffAuthContext";

export function RequireCustomer() {
  const { session } = useCustomerAuth();
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}

export function RequireStaff() {
  const { session } = useStaffAuth();
  return session ? <Outlet /> : <Navigate to="/staff/login" replace />;
}

export function RequireOwner() {
  const { session } = useStaffAuth();
  if (!session) return <Navigate to="/staff/login" replace />;
  if (session.role !== "OWNER") return <Navigate to="/staff/register" replace />;
  return <Outlet />;
}
