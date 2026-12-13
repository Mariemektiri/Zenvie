import React, { useState, useEffect } from "react";
import "./Home.scss";
import Featured from "../../components/featured/Featured";

import Slide from "../../components/Slide/Slide";
import CatCard from "../../components/catCard/CatCard";
import ProjectCard from "../../components/projectCard/ProjectCard";
import { cards, projects } from "../../data";
import newRequest from "../../utils/newRequest";
import { Element } from 'react-scroll';
import { useNavigate } from 'react-router-dom';


function Home() {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await newRequest.get('/categories');
        setCategories(response.data);
        console.log('data successfuly fetched');
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);
  const handleGetStartedClick = () => {
    navigate('/login');
  };
  return (
    <div className="home">
      
      <Featured />
       
      <Element name="categories-section" >
      {categories.length > 0 && (
        <Slide slidesToShow={5} arrowsScroll={5}>
          {categories.map(category => (
            <CatCard key={category._id} category={category} />
          ))}
        </Slide>
      )}
      </Element>
    
      <div className="features">
        <div className="container">
          <div className="item">
            <h1>Explore a Range of Holistic Wellness Services</h1>
            <div className="title">
              <img src="./img/check.png" alt="" />
              The Best Services for Every Budget
            </div>
            <p>
              Find high-quality services tailored to every budget. No hourly rates, just project-based pricing.
            </p>
            <div className="title">
              <img src="./img/check.png" alt="" />
              Quality Work Done Quickly
            </div>
            <p>
              Find the right professional to start working on your project within minutes.
            </p>
            
            <div className="title">
              <img src="./img/check.png" alt="" />
              24/7 Support
            </div>
            <p>
              Find high-quality services at every price point. No hourly rates, just project-based pricing.
            </p>
          </div>
          <div className="item">
            <video src="./img/ref.mp4" controls />
          </div>
        </div>
      </div>

             
            
               
           
             
              
             
      <Element name="business-section" className="features dark">
        <div className="container">
          <div className="item">
            <h1>
              Holistic Wellness Platform <i>ZenVie</i>
            </h1>
            <h1>
              Testimonials from Our Clients
            </h1>
            <p>
              "The team at ZenVie did an amazing job managing our social media accounts. They were professional, responsive, and helped us significantly increase our online presence."
            </p>
            <span>- John Doe, CEO of ABC Company</span>
            <p>
              "I highly recommend ZenVie for their excellent SEO services. They exceeded our expectations and our website now ranks on the first page of search results, driving more traffic to our business."
            </p>
            <span>- Jane Smith, Marketing Manager at XYZ Inc</span>
            <button onClick={handleGetStartedClick}>Ready to Get Started?</button>
          </div>
          <div className="item">
            <img src="./img/san.jpg" alt="" />
          </div>
        </div>
      </Element>

        <Element name="test-section">
        <ProjectCard projects={projects} />
        </Element>
       
    
    </div>
  );
}

export default Home;