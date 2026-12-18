import { useEffect, useState } from "react";
import { getStories } from "../api/api";
import StoryCard from "../components/StoryCard";
import StateMessage from "../components/StateMessage";

export default function StoryFeed() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStories()
      .then((data) => active && setStories(data))
      .catch(() => active && setError("Could not load stories. Please try again later."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <StateMessage title="Loading stories...">Please wait.</StateMessage>;
  if (error) return <StateMessage type="error" title="Something went wrong">{error}</StateMessage>;
  if (stories.length === 0) return <StateMessage title="No stories yet">Check back soon for new articles.</StateMessage>;

  return (
    <section>
      <div className="page-head">
        <h1>Stories</h1>
        <p>Articles about Creole culture and community.</p>
      </div>
      <div className="grid">
        {stories.map((s) => (
          <StoryCard key={s._id} story={s} />
        ))}
      </div>
    </section>
  );
}
