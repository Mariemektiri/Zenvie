import { FaRegStar, FaStar } from "react-icons/fa";

// Five stars for a rating out of 5. With `count`, also shows "4.8 (12)".
function Stars({ value = 0, count }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" title={value ? `${value.toFixed(1)} out of 5` : "No reviews yet"}>
      {[1, 2, 3, 4, 5].map((i) =>
        i <= rounded ? <FaStar key={i} aria-hidden /> : <FaRegStar key={i} className="off" aria-hidden />
      )}
      {count !== undefined && (
        <span className="stars-text">
          {count > 0 ? `${value.toFixed(1)} (${count})` : "New"}
        </span>
      )}
    </span>
  );
}

export default Stars;
