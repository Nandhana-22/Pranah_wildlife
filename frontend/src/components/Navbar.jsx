
import { Link, NavLink } from "react-router-dom";
import { Shield, Menu, X, LogIn } from "lucide-react";
import { useState } from "react";

const links = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Conflict Analysis", path: "/analytics" },
  { name: "Risk Prediction", path: "/prediction" },
  { name: "Hotspot Map", path: "/hotspots" },
  { name: "Wildlife", path: "/wildlife" },
  { name: "Forest Regions", path: "/map" },
  { name: "About PRANAH", path: "/about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <Shield size={19} />
          </span>

          <span className="brand-text">
            <strong>PRANAH</strong>
            <small>KOLLAM · KERALA</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <nav
          className={`nav-links ${menuOpen ? "open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={closeMenu}
            >
              {link.name}
            </NavLink>
          ))}

          <Link
            to="/report"
            className="nav-signin"
            onClick={closeMenu}
          >
            <LogIn size={15} />
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
