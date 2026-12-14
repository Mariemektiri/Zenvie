import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { FaCompass } from "react-icons/fa";

// Used both for unknown URLs and as the router's error page.
function NotFound() {
  const error = useRouteError();
  const isCrash = error && !(isRouteErrorResponse(error) && error.status === 404);
  if (isCrash) console.error(error);

  return (
    <div className="page container">
      <div className="status">
        <span className="status-icon">
          <FaCompass />
        </span>
        <h1>{isCrash ? "Something went wrong" : "Page not found"}</h1>
        <p>
          {isCrash
            ? "An unexpected error happened on this page. Please try again."
            : "The page you are looking for doesn't exist or has moved."}
        </p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
