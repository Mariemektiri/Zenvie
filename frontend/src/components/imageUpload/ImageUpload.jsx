import { useId, useState } from "react";
import { FaCloudUploadAlt, FaFilePdf, FaTimes } from "react-icons/fa";
import upload from "../../utils/upload";
import { mediaUrl } from "../../utils/media";
import { getErrorMessage } from "../../utils/errors";
import "./ImageUpload.scss";

// File picker that uploads as soon as files are chosen.
// Single mode:   value = "url",    onChange("url" | "")
// Multiple mode: value = ["url"],  onChange(["url", ...])
function ImageUpload({
  label,
  hint,
  value,
  onChange,
  multiple = false,
  accept = "image/*",
  required = false,
  onBusyChange,
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const urls = multiple ? value || [] : value ? [value] : [];

  const setBusyState = (state) => {
    setBusy(state);
    onBusyChange?.(state);
  };

  const handleFiles = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;

    setBusyState(true);
    setError("");
    try {
      const uploaded = await Promise.all(files.map((file) => upload(file)));
      onChange(multiple ? [...urls, ...uploaded] : uploaded[0]);
    } catch (err) {
      setError(getErrorMessage(err, "Upload failed. Please try another file."));
    } finally {
      setBusyState(false);
    }
  };

  const remove = (url) => onChange(multiple ? urls.filter((u) => u !== url) : "");
  const isPdf = (url) => /\.pdf$/i.test(url);
  const canAddMore = multiple || urls.length === 0;

  return (
    <div className="field">
      {label && (
        <label className="field-label" htmlFor={id}>
          {label}
          {required && " *"}
        </label>
      )}
      <div className="upload">
        {urls.map((url) => (
          <div className="upload__item" key={url}>
            {isPdf(url) ? (
              <a href={mediaUrl(url)} target="_blank" rel="noreferrer" className="upload__file">
                <FaFilePdf />
                <span>PDF</span>
              </a>
            ) : (
              <img src={mediaUrl(url)} alt="" />
            )}
            <button type="button" className="upload__remove" onClick={() => remove(url)} aria-label="Remove file">
              <FaTimes />
            </button>
          </div>
        ))}

        {canAddMore && (
          <label className={`upload__drop ${busy ? "is-busy" : ""}`} htmlFor={id}>
            <input
              id={id}
              className="visually-hidden"
              type="file"
              accept={accept}
              multiple={multiple}
              onChange={handleFiles}
              disabled={busy}
            />
            {busy ? <span className="spinner" /> : <FaCloudUploadAlt className="upload__icon" />}
            <span>{busy ? "Uploading…" : multiple ? "Add images" : "Choose file"}</span>
          </label>
        )}
      </div>
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default ImageUpload;
