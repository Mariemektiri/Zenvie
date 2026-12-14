import { useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import { useCategories } from "../../hooks/useCategories";
import { getErrorMessage } from "../../utils/errors";
import ImageUpload from "../imageUpload/ImageUpload";
import { Alert } from "../status/Status";
import "./GigForm.scss";

const EMPTY_GIG = {
  title: "",
  cat: "",
  cover: "",
  images: [],
  desc: "",
  shortTitle: "",
  shortDesc: "",
  deliveryTime: "",
  revisionNumber: "",
  features: [],
  price: "",
};

// Form shared by "New service" and "Edit service".
function GigForm({ initial, onSubmit, submitting, error, submitLabel = "Save" }) {
  const [gig, setGig] = useState(() => ({ ...EMPTY_GIG, ...initial }));
  const [feature, setFeature] = useState("");
  const [formError, setFormError] = useState("");
  const [uploading, setUploading] = useState(0);
  const { categories } = useCategories();

  const set = (name, value) => setGig((prev) => ({ ...prev, [name]: value }));
  const handleChange = (e) => set(e.target.name, e.target.value);
  const trackUpload = (busy) => setUploading((count) => count + (busy ? 1 : -1));

  const addFeature = () => {
    const value = feature.trim();
    if (value && !gig.features.includes(value)) set("features", [...gig.features, value]);
    setFeature("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!gig.cat) return setFormError("Please choose a category.");
    if (!gig.cover) return setFormError("Please upload a cover image.");
    setFormError("");
    onSubmit({
      ...gig,
      price: Number(gig.price),
      deliveryTime: Number(gig.deliveryTime),
      revisionNumber: Number(gig.revisionNumber),
    });
  };

  return (
    <form className="gig-form" onSubmit={handleSubmit}>
      <div className="gig-form__main">
        <section className="card gig-form__section">
          <h3>About the service</h3>
          <label className="field">
            <span className="field-label">Title *</span>
            <input
              className="input"
              name="title"
              value={gig.title}
              onChange={handleChange}
              placeholder="e.g. Private vinyasa yoga session for beginners"
              maxLength={120}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Category *</span>
            <select className="select" name="cat" value={gig.cat} onChange={handleChange} required>
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((category) => (
                <option key={category._id} value={category.slug}>
                  {category.name}
                </option>
              ))}
              {gig.cat && !categories.some((c) => c.slug === gig.cat) && (
                <option value={gig.cat}>{gig.cat}</option>
              )}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Description *</span>
            <textarea
              className="textarea"
              name="desc"
              value={gig.desc}
              onChange={handleChange}
              placeholder="Introduce your service: who it is for, how a session goes, what clients can expect."
              rows={8}
              required
            />
          </label>
        </section>

        <section className="card gig-form__section">
          <h3>Photos</h3>
          <ImageUpload
            label="Cover image"
            hint="Shown on cards and at the top of your service page. JPG, PNG or WEBP, up to 10 MB."
            value={gig.cover}
            onChange={(url) => set("cover", url)}
            onBusyChange={trackUpload}
            required
          />
          <ImageUpload
            label="Gallery"
            hint="Optional: more photos of your space or sessions."
            value={gig.images}
            onChange={(urls) => set("images", urls)}
            onBusyChange={trackUpload}
            multiple
          />
        </section>
      </div>

      <aside className="gig-form__side">
        <section className="card gig-form__section">
          <h3>Package</h3>
          <label className="field">
            <span className="field-label">Package name *</span>
            <input
              className="input"
              name="shortTitle"
              value={gig.shortTitle}
              onChange={handleChange}
              placeholder="e.g. 60-minute session"
              maxLength={60}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Short description *</span>
            <textarea
              className="textarea"
              name="shortDesc"
              value={gig.shortDesc}
              onChange={handleChange}
              placeholder="What exactly is included?"
              rows={3}
              required
            />
          </label>
          <div className="form-row">
            <label className="field">
              <span className="field-label">Delivery (days) *</span>
              <input
                className="input"
                type="number"
                min="1"
                name="deliveryTime"
                value={gig.deliveryTime}
                onChange={handleChange}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Revisions *</span>
              <input
                className="input"
                type="number"
                min="0"
                name="revisionNumber"
                value={gig.revisionNumber}
                onChange={handleChange}
                required
              />
            </label>
          </div>
          <label className="field">
            <span className="field-label">Price (USD) *</span>
            <input
              className="input"
              type="number"
              min="1"
              step="0.01"
              name="price"
              value={gig.price}
              onChange={handleChange}
              placeholder="45"
              required
            />
          </label>

          <div className="field">
            <span className="field-label">What&apos;s included</span>
            <div className="gig-form__feature-input">
              <input
                className="input"
                value={feature}
                onChange={(e) => setFeature(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="e.g. Personalised plan"
              />
              <button type="button" className="icon-btn" onClick={addFeature} aria-label="Add">
                <FaPlus />
              </button>
            </div>
            {gig.features.length > 0 && (
              <div className="chips">
                {gig.features.map((f) => (
                  <span className="chip" key={f}>
                    {f}
                    <button
                      type="button"
                      className="gig-form__chip-remove"
                      onClick={() => set("features", gig.features.filter((x) => x !== f))}
                      aria-label={`Remove ${f}`}
                    >
                      <FaTimes />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <Alert>{formError || (error && getErrorMessage(error))}</Alert>
        <button className="btn btn-primary btn-block" disabled={submitting || uploading > 0}>
          {submitting ? "Saving…" : uploading > 0 ? "Uploading images…" : submitLabel}
        </button>
      </aside>
    </form>
  );
}

export default GigForm;
