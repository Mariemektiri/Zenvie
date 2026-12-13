import React, { useEffect, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { Link as ScrollLink } from 'react-scroll';
import newRequest from "../../utils/newRequest";
import "./Navbar.scss";

function Navbar() {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);

  const { pathname } = useLocation();

  const isActive = () => {
    window.scrollY > 0 ? setActive(true) : setActive(false);
  };

  useEffect(() => {
    window.addEventListener("scroll", isActive);
    return () => {
      window.removeEventListener("scroll", isActive);
    };
  }, []);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await newRequest.post("/auth/logout");
      localStorage.setItem("currentUser", null);
      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  const handleBecomeASeller = () => {
    navigate("/become-a-seller");
  };

  return (
    <div className={active || pathname !== "/" ? "navbar active" : "navbar"}>
      <div className="container">
        <div className="logo">
          <RouterLink className="link" to="/">
            <span className="text">ZenVie</span>
          </RouterLink>
          
        </div>
        <div className="links">
        <ScrollLink to="categories-section" smooth={true} duration={190}><span>Categories</span></ScrollLink>
          <ScrollLink to="business-section" smooth={true} duration={500}><span>ZenVie Business</span></ScrollLink>
         
          
          <ScrollLink to="test-section" smooth={true} duration={240}><span>Testemonials</span></ScrollLink>
          {currentUser ? (
            <div className="user" onClick={() => setOpen(!open)}>
              <img src={currentUser.img || "/img/noavatar.jpg"} alt="" />
              <span>{currentUser?.username}</span>
              {open && (
                <div className="options">
                  {currentUser.isSeller && (
                    <>
                      <RouterLink className="link" to="/mygigs">
                        Services
                      </RouterLink>
                      <RouterLink className="link" to="/add">
                        Add New Service
                      </RouterLink>
                    </>
                  )}
                  <RouterLink className="link" to="/orders">
                    Orders
                  </RouterLink>
                  <RouterLink className="link" to="/messages">
                    Messages
                  </RouterLink>
                  <RouterLink className="link" onClick={handleLogout}>
                    Logout
                  </RouterLink>
                </div>
              )}
            </div>
          ) : (
            <>
              <RouterLink to="/login" className="link">Sign in</RouterLink>
              <RouterLink className="link" to="/register">
                <button>Join</button>
              </RouterLink>
            </>
          )}
        </div>
      </div>
      {(active || pathname !== "/") && (
        <>
          <hr />
         
          <hr />
        </>
      )}
    </div>
  );
}

export default Navbar;
