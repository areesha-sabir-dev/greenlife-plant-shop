import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../api";

// The token is checked by the server on every request; this only decides
// whether to show the app or the login page.
function ProtectedRoute() {
  return getToken() ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
