import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { categoryIcon } from "../../hooks/useCategories";
import "./CatCard.scss";

function CatCard({ category }) {
  const Icon = categoryIcon(category.slug);

  return (
    <Link to={`/gigs?cat=${encodeURIComponent(category.slug)}`} className="cat-card">
      <span className="cat-card__icon">
        <Icon />
      </span>
      <span className="cat-card__name">{category.name}</span>
      {category.description && <span className="cat-card__desc">{category.description}</span>}
      <span className="cat-card__more">
        Browse <FaArrowRight />
      </span>
    </Link>
  );
}

export default CatCard;
