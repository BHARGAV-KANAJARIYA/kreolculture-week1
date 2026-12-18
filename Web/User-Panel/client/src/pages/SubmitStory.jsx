import { useEffect, useState } from "react";
import api from "../api/api";

const DEFAULT_CATEGORIES = ["Community", "Language", "Food", "Music", "Culture"];

export default function SubmitStory() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Community");
  const [summary, setSummary] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [myStories, setMyStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/user/categories"), api.get("/user/my-stories")])
      .then(([catRes, storiesRes]) => {
        if (!active) return;
        const fetched = (catRes.data.data || []).map((c) => c.name);
        if (fetched.length > 0) {
          setCategories(fetched);
          setCategory(fetched[0]);
        }
        setMyStories(storiesRes.data.data || []);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) {
          setError("Could not load your submissions.");
        }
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
      const res = await api.post("/user/stories", {
        title,
        category,
        summary,
        coverImage,
        content,
      });
      setMyStories((prev) => [res.data.data, ...prev]);
      setTitle("");
      setSummary("");
      setCoverImage("");
      setContent("");
      setSuccess("Story submitted for admin approval.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit story.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack">
      <div className="panel">
        <h1>Submit a Story</h1>
        <p className="muted">Share an article about Creole culture. Stories are reviewed by an admin before publishing.</p>

        {error && <div className="alert">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Title
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>
          <label>
            Summary
            <input type="text" required value={summary} onChange={(e) => setSummary(e.target.value)} />
          </label>
          <label>
            Cover Image URL (optional)
            <input
              type="url"
              placeholder="https://..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
            />
          </label>
          <label>
            Content
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </label>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Submitting..." : "Submit Story"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2>My Submissions</h2>
        {loading ? (
          <p className="muted">Loading...</p>
        ) : myStories.length === 0 ? (
          <p className="muted">You haven&apos;t submitted any stories yet.</p>
        ) : (
          <ul className="simple-list">
            {myStories.map((s) => (
              <li key={s._id} className="list-row">
                <div>
                  <strong>{s.title}</strong>
                  <div className="small muted">{s.category}</div>
                </div>
                <span className={`status-pill status-${s.status || "approved"}`}>
                  {s.status || "approved"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
