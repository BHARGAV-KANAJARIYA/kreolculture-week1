import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="brand">
          Kreol<span>Culture</span>
        </Link>
        <nav aria-label="Primary navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/stories">Stories</NavLink>
        </nav>
      </div>
    </header>
  );
}
