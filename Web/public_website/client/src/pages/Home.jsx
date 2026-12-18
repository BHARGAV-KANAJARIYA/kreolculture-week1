import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStories } from "../api/api";
import StoryCard from "../components/StoryCard";
import StateMessage from "../components/StateMessage";

export default function Home() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStories()
      .then((data) => active && setStories(data.slice(0, 3)))
      .catch(() => active && setError("Could not load featured stories right now."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <span className="tag">Creole Culture &amp; Community</span>
        <h1>Stories that keep Creole heritage alive</h1>
        <p>
          Explore articles on Creole languages, music, food, festivals, and the communities
          that shape them around the world.
        </p>
        <Link to="/stories" className="btn">
          Browse all stories
        </Link>
      </section>

      <section className="home-stories">
        <div className="section-head">
          <h2>Latest Stories</h2>
          <Link to="/stories" className="section-link">
            View all →
          </Link>
        </div>

        {loading && <StateMessage title="Loading stories...">Please wait.</StateMessage>}
        {!loading && error && (
          <StateMessage type="error" title="Something went wrong">
            {error}
          </StateMessage>
        )}
        {!loading && !error && stories.length === 0 && (
          <StateMessage title="No stories yet">Check back soon for new articles.</StateMessage>
        )}
        {!loading && !error && stories.length > 0 && (
          <div className="grid">
            {stories.map((story) => (
              <StoryCard key={story._id} story={story} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
