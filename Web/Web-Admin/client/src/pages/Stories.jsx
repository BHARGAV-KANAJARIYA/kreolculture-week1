import { useEffect, useState } from "react";
import api from "../api/api";

const EMPTY_FORM = {
  title: "",
  category: "Community",
  author: "",
  summary: "",
  coverImage: "",
  content: "",
  status: "approved",
};

export default function Stories() {
  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState(["Community", "Language", "Food", "Music", "Culture"]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/admin/stories"), api.get("/admin/categories")])
      .then(([stRes, catRes]) => {
        if (!active) return;
        setStories(stRes.data.data || []);
        const catNames = (catRes.data.data || []).map((c) => c.name);
        if (catNames.length > 0) setCategories(catNames);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load stories.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      if (editingId) {
        const res = await api.patch(`/admin/stories/${editingId}`, form);
        setStories((prev) => prev.map((s) => (s._id === editingId ? res.data.data : s)));
        setSuccess("Story updated.");
      } else {
        const res = await api.post("/admin/stories", form);
        setStories((prev) => [res.data.data, ...prev]);
        setSuccess("Story created.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save story.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (story) => {
    setEditingId(story._id);
    setForm({
      title: story.title || "",
      category: story.category || "Community",
      author: story.author || "",
      summary: story.summary || "",
      coverImage: story.coverImage || "",
      content: story.content || "",
      status: story.status || "approved",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/stories/${id}`);
      setStories((prev) => prev.filter((s) => s._id !== id));
    } catch {
      setError("Could not delete story.");
    }
  };

  const visible = filter === "all"
    ? stories
    : stories.filter((s) => (s.status || "approved") === filter);

  return (
    <div className="stack">
      <div className="panel">
        <h1>{editingId ? "Edit Story" : "Add Story"}</h1>
        {error && <div className="alert">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Title
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <div className="form-grid">
            <label>
              Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </label>
            <label>
              Author
              <input type="text" placeholder="Optional" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </label>
            <label>
              Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>
          </div>
          <label>
            Summary
            <input type="text" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </label>
          <label>
            Cover Image URL (optional)
            <input type="url" placeholder="https://..." value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
          </label>
          <label>
            Content
            <textarea rows={4} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Story" : "Create Story"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="panel">
        <div className="row-between">
          <h2>All Stories ({visible.length})</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <p className="muted">Loading stories...</p>
        ) : visible.length === 0 ? (
          <p className="muted">No stories found.</p>
        ) : (
          <ul className="simple-list">
            {visible.map((s) => (
              <li key={s._id} className="list-row">
                <div>
                  <strong>{s.title}</strong>
                  <div className="small muted">{s.category} • {s.author || "Admin"}</div>
                </div>
                <div className="row-actions">
                  <span className={`status-pill status-${s.status || "approved"}`}>{s.status || "approved"}</span>
                  <button type="button" className="btn-secondary" onClick={() => startEdit(s)}>Edit</button>
                  <button type="button" className="btn-danger" onClick={() => handleDelete(s._id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
