import { Navigate, useLocation } from "react-router-dom";
import { useCurrentUser } from "../../utils/auth";

// Sends visitors to the login page (and back afterwards) when a page needs
// an account. With `seller`, only practitioners may open the page.
function RequireAuth({ children, seller = false }) {
  const user = useCurrentUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (seller && !user.isSeller) return <Navigate to="/" replace />;
  return children;
}

export default RequireAuth;
