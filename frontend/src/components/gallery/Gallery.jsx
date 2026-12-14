import { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { mediaUrl } from "../../utils/media";
import "./Gallery.scss";

function Gallery({ images = [], alt = "" }) {
  const [index, setIndex] = useState(0);
  if (!images.length) return null;

  const go = (step) => setIndex((i) => (i + step + images.length) % images.length);

  return (
    <div className="gallery">
      <div className="gallery__main">
        <img src={mediaUrl(images[index])} alt={alt} />
        {images.length > 1 && (
          <>
            <button type="button" className="gallery__nav prev" onClick={() => go(-1)} aria-label="Previous image">
              <FaChevronLeft />
            </button>
            <button type="button" className="gallery__nav next" onClick={() => go(1)} aria-label="Next image">
              <FaChevronRight />
            </button>
            <span className="gallery__count">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((img, i) => (
            <button
              type="button"
              key={`${img}-${i}`}
              className={i === index ? "active" : ""}
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
            >
              <img src={mediaUrl(img)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Gallery;
