import React from "react";
import { useLocation } from 'react-router-dom';
import "./ProjectDetails.scss"

function ProjectDetails() {
  const { state } = useLocation();
  const { card } = state;

  return (
    <div className="projectDetails">
      <img src={card.img} alt="" />
      <h2>{card.cat}</h2>
      <p>{card.description}</p>
      {/* Add more project details here */}
    </div>
  );
}

export default ProjectDetails;
