import React, { useState,useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import "./ProjectCard.scss";
import { Slider } from "infinite-react-carousel";


function ProjectCard({ projects }) {
  const [card] = useState(projects);
  const [index,setIndex]=useState(0);

  useEffect(()=>{
        const lastIndex = card.length - 1;
        if(index<0){
          setIndex(lastIndex);
        }
        if(index>lastIndex){
          setIndex(0);
        }
  },[index,card]);

  useEffect(()=>{
    let slider = setInterval(()=>{
      setIndex(index+1)
    },5000);
    return()=>{
      clearInterval(slider)
    }
  },[index])

  return (
    <section className="section">
      <div className="title">
        <h2>Testimonials</h2>
      </div>
      <div className="section-center">
        {card.map((item, indexCard) => {
          const { id, img, pp, cat, username } = item;
          let position = "nextSlide";
          if (index === indexCard) {
            position = "activeSlide";
          }
          if (indexCard === index - 1 || (index === 0 && indexCard === card.length - 1)) {
            position = "lastSlide";
          }
          return (
            <article className={position} key={id}>
              <img src={img} alt={username} className="card-img" />
              <h4>{username}</h4>
              <img className="pp"src={pp}/>
              <p className="cat">{cat}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default ProjectCard