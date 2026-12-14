import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaLock, FaUser } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { setCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { Alert } from "../../components/status/Status";
import "./Login.scss";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { state } = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await newRequest.post("/auth/login", { username, password });
      setCurrentUser(res.data);
      navigate(state?.from || (res.data.isSeller ? "/dashboard" : "/"), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__visual" style={{ backgroundImage: "url(/img/photos/ferns.jpg)" }}>
        <blockquote>
          “Almost everything will work again if you unplug it for a few minutes, including you.”
          <cite>Anne Lamott</cite>
        </blockquote>
      </div>

      <div className="auth__panel">
        <form className="auth__form" onSubmit={handleSubmit}>
          <h1>Welcome back</h1>
          <p className="auth__lead">Sign in to book sessions and message practitioners.</p>

          {state?.registered && (
            <Alert type="success">Your account is ready. Sign in to get started.</Alert>
          )}

          <label className="field">
            <span className="field-label">Username</span>
            <div className="input-icon">
              <FaUser />
              <input
                className="input"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="johndoe"
                required
                autoFocus
              />
            </div>
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <div className="input-icon">
              <FaLock />
              <input
                className="input"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </label>

          <Alert>{error}</Alert>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="auth__switch">
            New to ZenVie?{" "}
            <Link to="/register" className="link">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
