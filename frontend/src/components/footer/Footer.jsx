import React from "react";
import "./Footer.scss";

function Footer() {
  return (
    <div className="footer">
      <div className="container">
       
        <hr />
        <div className="bottom">
          <div className="left">
            <h2>SkillSprint</h2>
            <span>© 2024 SkillSprint</span>
          </div>
          <div className="right">
            <div className="social">
              <a href="https://twitter.com">
                <img src="/img/twitter.png" alt="Twitter" />
              </a>
              <a href="https://facebook.com">
                <img src="/img/facebook.png" alt="Facebook" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
