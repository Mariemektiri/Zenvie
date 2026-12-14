import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  FaBars,
  FaChartLine,
  FaChevronDown,
  FaComments,
  FaLeaf,
  FaPlus,
  FaShoppingBag,
  FaSignOutAlt,
  FaThList,
  FaTimes,
  FaUserTimes,
} from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { getErrorMessage } from "../../utils/errors";
import { setCurrentUser, useCurrentUser } from "../../utils/auth";
import Avatar from "../avatar/Avatar";
import "./Navbar.scss";

function Navbar() {
  const user = useCurrentUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus when the page changes or when clicking elsewhere.
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      await newRequest.post("/auth/logout");
    } catch {
      /* log out locally even if the server is unreachable */
    }
    setCurrentUser(null);
    queryClient.clear();
    navigate("/");
  };

  const handleDeleteAccount = async () => {
    setMenuOpen(false);
    const confirmed = window.confirm(
      "Delete your account? Your services, reviews and conversations will be removed. This cannot be undone."
    );
    if (!confirmed) return;
    try {
      await newRequest.delete(`/users/${user._id}`);
      setCurrentUser(null);
      queryClient.clear();
      navigate("/");
    } catch (err) {
      window.alert(getErrorMessage(err, "Your account could not be deleted."));
    }
  };

  const transparent =pathname === "/" && !scrolled && !mobileOpen;

  return (
    <header className={`navbar ${transparent ? "is-transparent" : "is-solid"}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" aria-label="ZenVie home">
          <span className="navbar__logo-mark">
            <FaLeaf />
          </span>
          ZenVie
        </Link>

        <nav className={`navbar__links ${mobileOpen ? "is-open" : ""}`} aria-label="Main">
          {user?.isSeller && (
            <NavLink to="/dashboard" className="navbar__link">
              Dashboard
            </NavLink>
          )}
          <NavLink to="/gigs" className="navbar__link">
            Explore
          </NavLink>
          <Link to="/#categories" className="navbar__link">
            Categories
          </Link>
          <Link to="/#practitioners" className="navbar__link">
            For practitioners
          </Link>
          <Link to="/#testimonials" className="navbar__link">
            Stories
          </Link>

          {!user && (
            <div className="navbar__auth">
              <Link to="/login" className="navbar__link">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join ZenVie
              </Link>
            </div>
          )}
        </nav>

        <div className="navbar__actions">
          {user && (
            <>
              <Link to="/messages" className="navbar__icon" aria-label="Messages" title="Messages">
                <FaComments />
              </Link>
              <div className="navbar__user" ref={menuRef}>
                <button
                  type="button"
                  className="navbar__user-btn"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <Avatar src={user.img} name={user.username} size={34} />
                  <span className="navbar__username">{user.username}</span>
                  <FaChevronDown className="navbar__chevron" />
                </button>

                {menuOpen && (
                  <div className="navbar__menu" role="menu">
                    <div className="navbar__menu-head">
                      <strong>{user.username}</strong>
                      <span>{user.isSeller ? "Practitioner" : "Member"}</span>
                    </div>
                    {user.isSeller && (
                      <>
                        <Link to="/dashboard" role="menuitem">
                          <FaChartLine /> Dashboard
                        </Link>
                        <Link to="/mygigs" role="menuitem">
                          <FaThList /> My services
                        </Link>
                        <Link to="/add" role="menuitem">
                          <FaPlus /> New service
                        </Link>
                      </>
                    )}
                    <Link to="/orders" role="menuitem">
                      <FaShoppingBag /> Orders
                    </Link>
                    <Link to="/messages" role="menuitem">
                      <FaComments /> Messages
                    </Link>
                    <button type="button" role="menuitem" onClick={handleLogout}>
                      <FaSignOutAlt /> Log out
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDeleteAccount}
                      className="danger navbar__menu-delete"
                    >
                      <FaUserTimes /> Delete account
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            className="navbar__burger"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
