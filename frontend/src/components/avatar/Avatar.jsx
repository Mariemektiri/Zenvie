import { useState } from "react";
import { mediaUrl } from "../../utils/media";

const COLORS = ["#2f5d50", "#c47a53", "#6b7f5e", "#8a6f9e", "#4f7a8c", "#a8875a"];

const colorFor = (name) => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
};

const initialsOf = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

// Profile picture, or coloured initials when there is no picture.
function Avatar({ src, name = "", size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };

  if (src && !failed) {
    return (
      <img
        className={`avatar ${className}`}
        src={mediaUrl(src)}
        alt={name}
        style={style}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className={`avatar avatar-fallback ${className}`}
      style={{ ...style, background: colorFor(name || "?") }}
      role="img"
      aria-label={name}
    >
      {initialsOf(name)}
    </span>
  );
}

export default Avatar;
