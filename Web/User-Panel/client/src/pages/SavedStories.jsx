import { useEffect, useState } from "react";
import api from "../api/api";

export default function SavedStories() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/user/saved")
      .then((res) => active && setStories(res.data.data || []))
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load saved stories.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleUnsave = async (storyId) => {
    try {
      await api.post(`/user/saved/${storyId}`);
      setStories((prev) => prev.filter((s) => s._id !== storyId));
    } catch {
      setError("Could not remove saved story.");
    }
  };

  if (loading) return <p className="muted">Loading saved stories...</p>;

  return (
    <div className="stack">
      <div className="panel">
        <h1>Saved Stories</h1>
        <p className="muted">Stories you bookmarked to read later.</p>
      </div>

      {error && <div className="alert">{error}</div>}

      {stories.length === 0 ? (
        <div className="panel">
          <p className="muted">You have no saved stories yet.</p>
        </div>
      ) : (
        stories.map((story) => (
          <article key={story._id} className="panel story-item">
            <div className="story-head">
              {story.coverImage && (
                <img className="story-thumb" src={story.coverImage} alt={story.title} />
              )}
              <div className="story-info">
                {story.category && <span className="badge">{story.category}</span>}
                <h2>{story.title}</h2>
                <p className="muted">{story.summary}</p>
              </div>
            </div>
            <div className="story-actions">
              <button type="button" className="btn-secondary" onClick={() => handleUnsave(story._id)}>
                Remove from Saved
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
