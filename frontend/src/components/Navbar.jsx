import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Zero Carbon One
      </Link>
      <NavLink
        to="/"
        end
        className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
      >
        All Bills
      </NavLink>
      <NavLink
        to="/upload"
        className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
      >
        Upload Bill
      </NavLink>
    </nav>
  );
}

export default Navbar;