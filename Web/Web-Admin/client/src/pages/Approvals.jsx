import { useEffect, useState } from "react";
import api from "../api/api";

export default function Approvals() {
  const [stories, setStories] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/admin/stories?status=pending"), api.get("/admin/comments")])
      .then(([stRes, cmRes]) => {
        if (!active) return;
        setStories(stRes.data.data || []);
        setComments(cmRes.data.data || []);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load approval queue.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleStoryStatus = async (id, status) => {
    setError("");
    try {
      await api.patch(`/admin/stories/${id}/status`, { status });
      setStories((prev) => prev.filter((s) => s._id !== id));
    } catch {
      setError("Could not update story status.");
    }
  };

  const handleCommentStatus = async (id, status) => {
    setError("");
    try {
      const res = await api.patch(`/admin/comments/${id}/status`, { status });
      setComments((prev) => prev.map((c) => (c._id === id ? res.data.data : c)));
    } catch {
      setError("Could not update comment status.");
    }
  };

  const handleDeleteComment = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/comments/${id}`);
      setComments((prev) => prev.filter((c) => c._id !== id));
    } catch {
      setError("Could not delete comment.");
    }
  };

  if (loading) return <p className="muted">Loading approval queue...</p>;

  return (
    <div className="stack">
      {error && <div className="alert">{error}</div>}

      <div className="panel">
        <h1>Pending Story Approvals ({stories.length})</h1>
        {stories.length === 0 ? (
          <p className="muted">No pending stories to review.</p>
        ) : (
          <ul className="simple-list">
            {stories.map((s) => (
              <li key={s._id} className="list-row">
                <div>
                  <strong>{s.title}</strong>
                  <div className="small muted">{s.category} • By {s.author || "User"}</div>
                  <p className="small">{s.summary}</p>
                </div>
                <div className="row-actions">
                  <button type="button" className="btn" onClick={() => handleStoryStatus(s._id, "approved")}>
                    Approve
                  </button>
                  <button type="button" className="btn-danger" onClick={() => handleStoryStatus(s._id, "rejected")}>
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel">
        <h2>Comments Moderation ({comments.length})</h2>
        {comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <ul className="simple-list">
            {comments.map((c) => (
              <li key={c._id} className="list-row">
                <div>
                  <strong>{c.authorName}</strong>{" "}
                  <span className="small muted">on {c.story?.title || "Story"}</span>
                  <p className="small">{c.text}</p>
                </div>
                <div className="row-actions">
                  <span className={`status-pill status-${c.status || "approved"}`}>{c.status || "approved"}</span>
                  {c.status !== "approved" && (
                    <button type="button" className="btn-secondary" onClick={() => handleCommentStatus(c._id, "approved")}>
                      Approve
                    </button>
                  )}
                  {c.status !== "rejected" && (
                    <button type="button" className="btn-secondary" onClick={() => handleCommentStatus(c._id, "rejected")}>
                      Hide
                    </button>
                  )}
                  <button type="button" className="btn-danger" onClick={() => handleDeleteComment(c._id)}>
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
