import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { logout } from "../utils/auth";

export default function Home() {
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/auth/me"), api.get("/admin/stats")])
      .then(([me, st]) => {
        if (!active) return;
        setAdmin(me.data.user);
        setStats(st.data.data);
      })
      .catch((err) => {
        if (!active) return;
        const status = err.response?.status;
        if (status === 403) {
          logout();
          window.location.href = "/login";
        } else if (status !== 401) {
          setError("Could not load the dashboard.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!admin || !stats) return <p className="muted">Loading...</p>;

  return (
    <div className="stack">
      <div className="panel">
        <h1>Admin Dashboard</h1>
        <p className="muted">Signed in as {admin.name} ({admin.email})</p>
        <div className="cards">
          <div className="stat"><strong>{stats.users}</strong><span>Users</span></div>
          <div className="stat"><strong>{stats.admins}</strong><span>Admins</span></div>
          <div className="stat"><strong>{stats.stories}</strong><span>Published Stories</span></div>
          <div className="stat"><strong>{stats.pendingStories ?? 0}</strong><span>Pending Approvals</span></div>
          <div className="stat"><strong>{stats.categories ?? 0}</strong><span>Categories</span></div>
          <div className="stat"><strong>{stats.comments ?? 0}</strong><span>Comments</span></div>
        </div>
      </div>

      <div className="panel">
        <h2>Quick Management</h2>
        <div className="row-actions">
          <Link to="/stories" className="btn-secondary">Manage Stories</Link>
          <Link to="/approvals" className="btn-secondary">Review Approvals</Link>
          <Link to="/categories" className="btn-secondary">Manage Categories</Link>
          <Link to="/users" className="btn-secondary">Manage Users</Link>
        </div>
      </div>
    </div>
  );
}
