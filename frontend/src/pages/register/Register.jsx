import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaCertificate } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { getErrorMessage } from "../../utils/errors";
import ImageUpload from "../../components/imageUpload/ImageUpload";
import { Alert } from "../../components/status/Status";
import "../login/Login.scss";
import "./Register.scss";

function Register() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [user, setUser] = useState({
    username: "",
    email: "",
    password: "",
    country: "",
    img: "",
    isSeller: params.get("practitioner") === "1",
    certificationDetails: "",
    certificationFile: "",
    phone: "",
    desc: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(0);

  const set = (name, value) => setUser((prev) => ({ ...prev, [name]: value }));
  const handleChange = (e) => set(e.target.name, e.target.value);
  const trackUpload = (busy) => setUploading((count) => count + (busy ? 1 : -1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (user.isSeller && !user.certificationFile) {
      setError("Please upload your certificate.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await newRequest.post("/auth/register", user);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__visual" style={{ backgroundImage: "url(/img/photos/aloe.jpg)" }}>
        <blockquote>
          “Take care of your body. It&apos;s the only place you have to live.”
          <cite>Jim Rohn</cite>
        </blockquote>
      </div>

      <div className="auth__panel">
        <form className="auth__form register" onSubmit={handleSubmit}>
          <h1>Create your account</h1>
          <p className="auth__lead">Join ZenVie to book sessions or offer your own.</p>

          <div className="form-row">
            <label className="field">
              <span className="field-label">Username *</span>
              <input
                className="input"
                name="username"
                autoComplete="username"
                value={user.username}
                onChange={handleChange}
                placeholder="johndoe"
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Country *</span>
              <input
                className="input"
                name="country"
                autoComplete="country-name"
                value={user.country}
                onChange={handleChange}
                placeholder="France"
                required
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Email *</span>
            <input
              className="input"
              name="email"
              type="email"
              autoComplete="email"
              value={user.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Password *</span>
            <input
              className="input"
              name="password"
              type="password"
              autoComplete="new-password"
              value={user.password}
              onChange={handleChange}
              minLength={6}
              placeholder="At least 6 characters"
              required
            />
          </label>

          <ImageUpload
            label="Profile photo"
            hint="Optional"
            value={user.img}
            onChange={(url) => set("img", url)}
            onBusyChange={trackUpload}
          />

          <div className="register__seller card">
            <label className="switch">
              <input
                type="checkbox"
                checked={user.isSeller}
                onChange={(e) => set("isSeller", e.target.checked)}
              />
              <span className="switch-track" />
              <span>
                <strong>I&apos;m a wellness practitioner</strong>
                <small>Offer your services on ZenVie</small>
              </span>
            </label>

            {user.isSeller && (
              <div className="register__seller-fields">
                <Alert type="info">
                  <FaCertificate />
                  <span>
                    Practitioners need to share a certification so clients know who they are
                    booking.
                  </span>
                </Alert>
                <label className="field">
                  <span className="field-label">Certification *</span>
                  <input
                    className="input"
                    name="certificationDetails"
                    value={user.certificationDetails}
                    onChange={handleChange}
                    placeholder="e.g. RYT 200, Yoga Alliance, 2021"
                    required
                  />
                </label>
                <ImageUpload
                  label="Certificate file"
                  hint="Image or PDF, up to 10 MB."
                  accept="image/*,application/pdf"
                  value={user.certificationFile}
                  onChange={(url) => set("certificationFile", url)}
                  onBusyChange={trackUpload}
                  required
                />
                <label className="field">
                  <span className="field-label">Phone</span>
                  <input
                    className="input"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={user.phone}
                    onChange={handleChange}
                    placeholder="+33 6 12 34 56 78"
                  />
                </label>
                <label className="field">
                  <span className="field-label">About you</span>
                  <textarea
                    className="textarea"
                    name="desc"
                    value={user.desc}
                    onChange={handleChange}
                    placeholder="Your background, your approach, what clients can expect."
                    rows={4}
                  />
                </label>
              </div>
            )}
          </div>

          <Alert>{error}</Alert>

          <button className="btn btn-primary btn-block" disabled={loading || uploading > 0}>
            {loading ? "Creating account…" : uploading > 0 ? "Uploading…" : "Create account"}
          </button>

          <p className="auth__switch">
            Already have an account?{" "}
            <Link to="/login" className="link">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
