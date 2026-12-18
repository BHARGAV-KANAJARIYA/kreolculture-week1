import { useEffect, useState } from "react";
import api from "../api/api";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/admin/categories")
      .then((res) => active && setCategories(res.data.data || []))
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load categories.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        const res = await api.patch(`/admin/categories/${editingId}`, { name, description });
        setCategories((prev) => prev.map((c) => (c._id === editingId ? res.data.data : c)));
      } else {
        const res = await api.post("/admin/categories", { name, description });
        setCategories((prev) => [...prev, res.data.data]);
      }
      setName("");
      setDescription("");
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save category.");
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch {
      setError("Could not delete category.");
    }
  };

  return (
    <div className="stack">
      <div className="panel">
        <h1>{editingId ? "Edit Category" : "Add Category"}</h1>
        {error && <div className="alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Name
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Description (optional)
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn">{editingId ? "Update" : "Create Category"}</button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setName("");
                  setDescription("");
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="panel">
        <h2>Categories ({categories.length})</h2>
        {loading ? (
          <p className="muted">Loading...</p>
        ) : categories.length === 0 ? (
          <p className="muted">No categories created yet.</p>
        ) : (
          <ul className="simple-list">
            {categories.map((c) => (
              <li key={c._id} className="list-row">
                <div>
                  <strong>{c.name}</strong>
                  {c.description && <div className="small muted">{c.description}</div>}
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setEditingId(c._id);
                      setName(c.name);
                      setDescription(c.description || "");
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="btn-danger" onClick={() => handleDelete(c._id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
