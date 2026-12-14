import { FaExclamationTriangle, FaLeaf } from "react-icons/fa";
import { getErrorMessage } from "../../utils/errors";

export const Loader = ({ label = "Loading…" }) => (
  <div className="status" role="status">
    <span className="spinner" />
    <span>{label}</span>
  </div>
);

export const ErrorState = ({ error, title = "Something went wrong", action }) => (
  <div className="status error" role="alert">
    <span className="status-icon">
      <FaExclamationTriangle />
    </span>
    <h3>{title}</h3>
    <p>{getErrorMessage(error)}</p>
    {action}
  </div>
);

export const EmptyState = ({ icon: Icon = FaLeaf, title, children, action }) => (
  <div className="status">
    <span className="status-icon">
      <Icon />
    </span>
    <h3>{title}</h3>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export const Alert = ({ type = "error", children }) =>
  children ? (
    <div className={`alert alert-${type}`} role={type === "error" ? "alert" : "status"}>
      {children}
    </div>
  ) : null;
