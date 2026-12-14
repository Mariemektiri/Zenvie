import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaLeaf, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import { useCategories } from "../../hooks/useCategories";
import "./Footer.scss";

function Footer() {
  const { categories } = useCategories();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Link to="/" className="footer__logo">
              <FaLeaf /> ZenVie
            </Link>
            <p>
              Holistic wellness services from certified practitioners, for your body, mind and
              soul.
            </p>
            <div className="footer__social">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <FaTwitter />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <FaFacebookF />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <FaLinkedinIn />
              </a>
            </div>
          </div>

          <div className="footer__col">
            <h4>Categories</h4>
            {categories.slice(0, 6).map((category) => (
              <Link key={category._id} to={`/gigs?cat=${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </div>

          <div className="footer__col">
            <h4>ZenVie</h4>
            <Link to="/gigs">Explore services</Link>
            <Link to="/#practitioners">For practitioners</Link>
            <Link to="/#testimonials">Stories</Link>
          </div>

          <div className="footer__col">
            <h4>Account</h4>
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create an account</Link>
            <Link to="/orders">Orders</Link>
            <Link to="/messages">Messages</Link>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} ZenVie. All rights reserved.</span>
          <span>Made for calmer days.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
