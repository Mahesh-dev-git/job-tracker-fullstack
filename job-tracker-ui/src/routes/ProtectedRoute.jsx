import { Navigate } from "react-router-dom";
import { getUser } from "../utils/auth";

function ProtectedRoute({ children }) {
  if (!getUser()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;