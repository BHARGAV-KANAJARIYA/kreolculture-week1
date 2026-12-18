import { Link, NavLink, useNavigate } from "react-router-dom";
import { logout, isLoggedIn } from "../utils/auth";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">Kreol<span>Culture</span> <small>User Panel</small></Link>
        <nav>
          {loggedIn ? (
            <>
              <NavLink to="/" end>Stories</NavLink>
              <NavLink to="/saved">Saved</NavLink>
              <NavLink to="/submit">Submit Story</NavLink>
              <NavLink to="/profile">Profile</NavLink>
              <button className="link-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
