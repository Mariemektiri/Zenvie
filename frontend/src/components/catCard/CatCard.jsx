import React from "react";
import { Link } from "react-router-dom";
import "./CatCard.scss";

function CatCard({ category }) {
  return (
    <Link to={`/gigs?cat=${category.slug}`}>
      <div className="catCard">
        <img src={category.cover} alt="" />
       
        <span className="title">{category.name}</span>
      </div>
    </Link>
  );
}

export default CatCard;
