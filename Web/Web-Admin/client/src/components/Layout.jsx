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
        <Link to="/" className="brand">Kreol<span>Culture</span> <small>Admin</small></Link>
        <nav>
          {loggedIn && (
            <>
              <NavLink to="/" end>Dashboard</NavLink>
              <NavLink to="/stories">Stories</NavLink>
              <NavLink to="/approvals">Approvals</NavLink>
              <NavLink to="/categories">Categories</NavLink>
              <NavLink to="/users">Users</NavLink>
              <button className="link-btn" onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
