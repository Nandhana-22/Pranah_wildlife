
import { Link, NavLink } from "react-router-dom";
import { Leaf, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { name: "Home", path: "/" },
  { name: "Dashboard", path: "/dashboard" },
  { name: "Risk Prediction", path: "/prediction" },
  { name: "Conflict Map", path: "/map" },
  { name: "Analytics", path: "/analytics" },
  { name: "About", path: "/about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-icon">
          <Leaf size={23} />
        </span>

        <span>
          <strong>PRANAH</strong>
          <small>WILDLIFE INTELLIGENCE</small>
        </span>
      </Link>

      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <nav
        className={menuOpen ? "nav-links open" : "nav-links"}
        aria-label="Main navigation"
      >
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            onClick={closeMenu}
          >
            {link.name}
          </NavLink>
        ))}

        <Link
          to="/report"
          className="nav-report"
          onClick={closeMenu}
        >
          Report an Incident
        </Link>
      </nav>
    </header>
  );
}
