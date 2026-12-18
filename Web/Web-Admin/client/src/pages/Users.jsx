import { useEffect, useState } from "react";
import api from "../api/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [meId, setMeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/auth/me"), api.get("/admin/users")])
      .then(([meRes, usersRes]) => {
        if (!active) return;
        setMeId(meRes.data.user?.id);
        setUsers(usersRes.data.data || []);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load users.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleUpdate = async (id, payload) => {
    setError("");
    try {
      const res = await api.patch(`/admin/users/${id}`, payload);
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data.data : u)));
    } catch (err) {
      setError(err.response?.data?.message || "Could not update user.");
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete user.");
    }
  };

  if (loading) return <p className="muted">Loading users...</p>;

  return (
    <div className="panel">
      <h1>Manage Users ({users.length})</h1>
      {error && <div className="alert">{error}</div>}
      {users.length === 0 ? (
        <p className="muted">No users found.</p>
      ) : (
        <ul className="simple-list">
          {users.map((u) => {
            const isSelf = String(u._id) === String(meId);
            const active = u.isActive !== false;
            return (
              <li key={u._id} className="list-row">
                <div>
                  <strong>{u.name}</strong>{" "}
                  <span className="small muted">({u.email})</span>
                  <div className="small muted">
                    Role: {u.role} • Status: {active ? "Active" : "Deactivated"}
                  </div>
                </div>
                {!isSelf && (
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleUpdate(u._id, { role: u.role === "admin" ? "user" : "admin" })}
                    >
                      Make {u.role === "admin" ? "User" : "Admin"}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleUpdate(u._id, { isActive: !active })}
                    >
                      {active ? "Deactivate" : "Activate"}
                    </button>
                    <button type="button" className="btn-danger" onClick={() => handleDelete(u._id)}>
                      Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
