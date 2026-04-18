
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const fn = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Close on resize to desktop
  useEffect(() => {
    const fn = () => { if (window.innerWidth >= 768) setMenuOpen(false); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const isDashboard =
    location.pathname.includes("-dashboard") ||
    location.pathname.includes("/teacher/subject") ||
    location.pathname.includes("/student/subject");

  if (isDashboard) return null;

  const isHome = location.pathname === "/";

  return (
    <header className="header">
      {!isHome && (
        <button
          className="header-back-btn"
          onClick={() => navigate(-1)}
          title="Go Back"
        >
          ←
        </button>
      )}

      <Link to="/" className="logo" style={{ textDecoration: "none" }}>
        GroupSphere
      </Link>

      {/* Desktop nav — hidden on mobile */}
      <nav className="nav">
        <Link to="/">Home</Link>
        <Link to="/features">Features</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Link
        to="/role-select"
        className="demo-btn"
        style={{ textDecoration: "none", flexShrink: 0 }}
      >
        Get Started
      </Link>

      {/* Mobile dropdown wrapper — hidden on desktop */}
      <div className="header-mobile-wrapper" ref={menuRef}>
        <button
          className={`header-hamburger ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Dropdown menu */}
        {menuOpen && (
          <div className="header-dropdown">
            <Link to="/" onClick={() => setMenuOpen(false)}>🏠 Home</Link>
            <Link to="/features" onClick={() => setMenuOpen(false)}>✨ Features</Link>
            <Link to="/about" onClick={() => setMenuOpen(false)}>📖 About</Link>
            <Link to="/contact" onClick={() => setMenuOpen(false)}>📞 Contact</Link>
            <div className="header-dropdown-divider"></div>
            <Link to="/role-select" onClick={() => setMenuOpen(false)} className="header-dropdown-cta">
              🚀 Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}