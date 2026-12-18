import { useEffect, useState } from "react";
import api from "../api/api";

export default function Home() {
  const [user, setUser] = useState(null);
  const [stories, setStories] = useState([]);
  const [openCommentsId, setOpenCommentsId] = useState(null);
  const [commentsByStory, setCommentsByStory] = useState({});
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/auth/me"), api.get("/user/stories")])
      .then(([meRes, storiesRes]) => {
        if (!active) return;
        setUser(meRes.data.user);
        setStories(storiesRes.data.data || []);
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) {
          setError("Could not load your dashboard.");
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleToggleSave = async (storyId) => {
    setActionError("");
    try {
      const res = await api.post(`/user/saved/${storyId}`);
      setStories((prev) =>
        prev.map((s) => (s._id === storyId ? { ...s, isSaved: res.data.saved } : s))
      );
    } catch {
      setActionError("Could not update saved story.");
    }
  };

  const handleToggleComments = async (storyId) => {
    if (openCommentsId === storyId) {
      setOpenCommentsId(null);
      return;
    }
    setOpenCommentsId(storyId);
    setActionError("");
    try {
      const res = await api.get(`/user/stories/${storyId}/comments`);
      setCommentsByStory((prev) => ({ ...prev, [storyId]: res.data.data || [] }));
    } catch {
      setActionError("Could not load comments.");
    }
  };

  const handleAddComment = async (e, storyId) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    setActionError("");
    try {
      const res = await api.post(`/user/stories/${storyId}/comments`, { text });
      setCommentsByStory((prev) => ({
        ...prev,
        [storyId]: [res.data.data, ...(prev[storyId] || [])],
      }));
      setCommentText("");
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not post comment.");
    }
  };

  const handleDeleteComment = async (storyId, commentId) => {
    setActionError("");
    try {
      await api.delete(`/user/comments/${commentId}`);
      setCommentsByStory((prev) => ({
        ...prev,
        [storyId]: (prev[storyId] || []).filter((c) => c._id !== commentId),
      }));
    } catch {
      setActionError("Could not delete comment.");
    }
  };

  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <div className="alert">{error}</div>;

  return (
    <div className="stack">
      <div className="panel">
        <h1>Welcome, {user?.name}</h1>
        <p className="muted">Browse Creole stories, save your favorites, and join the discussion.</p>
      </div>

      {actionError && <div className="alert">{actionError}</div>}

      {stories.length === 0 ? (
        <div className="panel">
          <p className="muted">No published stories available yet.</p>
        </div>
      ) : (
        stories.map((story) => {
          const isOpen = openCommentsId === story._id;
          const comments = commentsByStory[story._id] || [];
          return (
            <article key={story._id} className="panel story-item">
              <div className="story-head">
                {story.coverImage && (
                  <img className="story-thumb" src={story.coverImage} alt={story.title} />
                )}
                <div className="story-info">
                  {story.category && <span className="badge">{story.category}</span>}
                  <h2>{story.title}</h2>
                  <p className="muted">{story.summary}</p>
                  <p className="small muted">By {story.author || "KreolCulture"}</p>
                </div>
              </div>

              <div className="story-actions">
                <button
                  type="button"
                  className={story.isSaved ? "btn-secondary active" : "btn-secondary"}
                  onClick={() => handleToggleSave(story._id)}
                >
                  {story.isSaved ? "Saved ★" : "Save Story ☆"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleToggleComments(story._id)}
                >
                  {isOpen ? "Hide Comments" : "Comments"}
                </button>
              </div>

              {isOpen && (
                <div className="comments-box">
                  <form className="comment-form" onSubmit={(e) => handleAddComment(e, story._id)}>
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <button type="submit" className="btn">Post</button>
                  </form>
                  {comments.length === 0 ? (
                    <p className="muted small">No comments yet. Be the first to comment.</p>
                  ) : (
                    <ul className="comment-list">
                      {comments.map((c) => (
                        <li key={c._id} className="comment-item">
                          <div>
                            <strong>{c.authorName}</strong>
                            <p>{c.text}</p>
                          </div>
                          {String(c.user) === String(user?.id) && (
                            <button
                              type="button"
                              className="link-btn small"
                              onClick={() => handleDeleteComment(story._id, c._id)}
                            >
                              Delete
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          );
        })
      )}
    </div>
  );
}
